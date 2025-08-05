const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const Receipt = require('../models/Receipt');
const PatientProfile = require('../models/PatientProfile');
const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.createCheckoutSession = async (req, res) => {
    try {
        const { 
            priceId, 
            successUrl, 
            cancelUrl, 
            bookingData, 
            email, 
            name, 
            phone, 
            userId,
            countryCode,
            dateOfBirth,
            emergencyContact 
        } = req.body;

        if (!priceId) {
            return res.status(400).json({ error: 'Missing Stripe priceId' });
        }

        // Check if Stripe secret key is configured
        if (!process.env.STRIPE_SECRET_KEY) {
            console.error('❌ STRIPE_SECRET_KEY environment variable is not set');
            return res.status(500).json({ error: 'Payment system not configured. Please check server configuration.' });
        }

        // Prepare metadata
        let metadata = {
            priceId: priceId,
            sessionId: '',
            phone: phone,
            userId: userId,
            subscriptionType: '',
            customerName: name,
            customerEmail: email,
            countryCode: countryCode,
            dateOfBirth: dateOfBirth,
            emergencyContact: emergencyContact ? JSON.stringify(emergencyContact) : null
        };

        let patientProfile = null;
        if (userId) {
            patientProfile = await PatientProfile.findOne({ user: userId });
        }

        // Determine payment type based on priceId
        let paymentType = 'custom_price'; // default
        let isSubscription = false;
        
        // Map specific price IDs to subscription types
        if (priceId === 'price_1RmE7QFRtxUdrNGCJ44NM9fJ') {
            paymentType = 'monthly_subscription';
            isSubscription = true;
            metadata.subscriptionType = 'monthly_subscription';
        } else if (priceId === 'price_1RnJRDFRtxUdrNGCKCvbUIug') {
            paymentType = 'weekly_subscription';
            isSubscription = true;
            metadata.subscriptionType = 'weekly_subscription';
        }
        
        console.log(`Creating ${isSubscription ? paymentType : 'custom payment'} checkout session with priceId: ${priceId}`);

        // Create Stripe checkout session with appropriate mode
        const sessionConfig = {
            payment_method_types: ['card'],
            mode: isSubscription ? 'subscription' : 'payment',
            line_items: [
                {
                    price: priceId,
                    quantity: 1
                }
            ],
            success_url: successUrl || `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: cancelUrl || `${process.env.FRONTEND_URL}/payment/cancel`,
            metadata: metadata,
            phone_number_collection: {
                enabled: true
            },
            billing_address_collection: 'auto',
            customer_email: email
        };

        const session = await stripe.checkout.sessions.create(sessionConfig);
        
        // Update session metadata with sessionId
        metadata.sessionId = session.id;
        await stripe.checkout.sessions.update(session.id, { metadata });
        
        // Save payment record
        const payment = await Payment.create({
            patient: patientProfile ? patientProfile._id : undefined,
            amountCents: isSubscription ? (priceId === 'price_1RmE7QFRtxUdrNGCJ44NM9fJ' ? 7900 : 2000) : null,
            currency: 'AUD',
            type: paymentType,
            stripePaymentIntentId: session.id,
            status: 'pending',
            metadata: {
                ...metadata,
                paymentIntentId: null,
                clientSecret: null,
                subscriptionType: metadata.subscriptionType
            }
        });

        console.log('Payment record created:', {
            id: payment._id,
            status: payment.status,
            paymentIntentId: session.id,
            metadata: {
                ...payment.metadata,
                customerEmail: 'REDACTED',
                phone: 'REDACTED'
            }
        });

        console.log(`✅ ${paymentType} checkout session created:`, {
            sessionId: session.id,
            patientId: patientProfile ? patientProfile._id : 'Not available yet',
            userId: userId || 'Not available'
        });

        res.json({ url: session.url });
    } catch (error) {
        console.error('❌ Error creating checkout session:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.createRescheduleSession = async (req, res) => {
  try {
    const { sessionId, priceId, amount, successUrl, cancelUrl } = req.body;

    if (!sessionId || !priceId || !amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Get the nurse session to get patient ID
    const NurseSession = require('../models/NurseSession');
    const session = await NurseSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Get patient details for email
    const patientProfile = await PatientProfile.findById(session.patientId);
    const user = patientProfile ? await User.findById(patientProfile.user) : null;
    const email = user?.email;

    // Create Stripe checkout session
    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price: priceId,
          quantity: 1
        }
      ],
      success_url: `${process.env.FRONTEND_URL}/reschedule/payment/success?session_id={CHECKOUT_SESSION_ID}&nurse_session_id=${sessionId}`,
      cancel_url: cancelUrl || `${process.env.FRONTEND_URL}/dashboard`,
      metadata: {
        sessionId,
        type: 'reschedule_payment'
      },
      customer_email: email // Add this line to autofill email
    });

    // Create payment record
    await Payment.create({
      patient: session.patientId,
      amountCents: amount,
      currency: 'AUD',
      type: 'reschedule_payment',
      stripePaymentIntentId: stripeSession.id,
      status: 'pending',
      metadata: {
        sessionId,
        priceId,
        type: 'reschedule_payment'
      }
    });

    return res.json({
      url: stripeSession.url,
      sessionId: stripeSession.id
    });

  } catch (err) {
    console.error('Error creating reschedule payment session:', err);
    res.status(500).json({ 
      error: 'Failed to create reschedule payment session',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Add webhook handler for payment completion
exports.handleWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
        console.log('✅ Webhook signature verified');
        console.log('Event type:', event.type);
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        switch (event.type) {
            case 'checkout.session.completed': {
                const session = event.data.object;
                console.log('✅ Webhook: Checkout session completed:', session.id);
                console.log('Full session data:', JSON.stringify(session, null, 2));

                try {
                    // Get phone from Stripe's built-in phone collection
                    const phone = session.customer_details?.phone;
                    console.log('Phone from Stripe:', phone);

                    const email = session.customer_details?.email;
                    const name = session.customer_details?.name || email?.split('@')[0];

                    // Check if this is a reschedule payment
                    if (session.metadata?.type === 'reschedule_payment') {
                        console.log('🔄 Processing reschedule payment');
                        
                        // Update payment status
                        const payment = await Payment.findOneAndUpdate(
                            { stripePaymentIntentId: session.id },
                            {
                                status: 'completed',
                                completedAt: new Date()
                            },
                            { new: true }
                        );

                        if (!payment) {
                            console.error('❌ Payment not found for reschedule session:', session.id);
                            return;
                        }

                        console.log('✅ Reschedule payment completed:', payment._id);
                        return;
                    }

                    // For subscription payments, update patient status
                    if (session.metadata?.subscriptionType?.includes('subscription')) {
                        const payment = await Payment.findOne({ stripePaymentIntentId: session.id });
                        
                        if (payment && payment.patient) {
                            // Update patient status to active
                            const patientUpdate = await PatientProfile.findByIdAndUpdate(
                                payment.patient,
                                { 
                                    $set: {
                                        status: 'active',
                                        subscription_status: 'active',
                                        lastPaymentSuccess: new Date()
                                    }
                                },
                                { new: true }
                            );

                            console.log('✅ Patient status updated to active:', {
                                patientId: patientUpdate._id,
                                status: patientUpdate.status,
                                subscriptionStatus: patientUpdate.subscription_status
                            });
                        }
                    }

                    // Rest of the existing webhook code...
                    if (!phone) {
                        console.error('❌ No phone number found in session data');
                        return;
                    }

                    // Check if user exists
                    let user = await User.findOne({ email });
                    let patientProfile = null;
                    
                    if (!user) {
                        const hashedPassword = await bcrypt.hash('adhd2025', 10);
                        
                        user = await User.create({
                            name,
                            email,
                            passwordHash: hashedPassword,
                            role: 'patient',
                            timezone: 'UTC',
                            emailVerified: true,
                            phone: phone // Phone is already in international format from Stripe
                        });
                        console.log('✅ User created with phone:', phone);

                        // Create patient profile
                        if (user.role === 'patient') {
                            try {
                                patientProfile = await PatientProfile.create({
                                    user: user._id,
                                    name: user.name,
                                    email: user.email,
                                    dateOfBirth: null,
                                    countryCode: null,
                                    phone: phone, // Phone is already in international format from Stripe
                                    emergencyContact: { name: null, phone: null },
                                    medicalHistory: {},
                                    intakeStatus: 'pending',
                                    assignedPsychiatrist: null
                                });
                                console.log('✅ Patient profile created with phone:', patientProfile.phone);
                            } catch (profileError) {
                                console.error('❌ Failed to create patient profile:', profileError);
                            }
                        }
                    } else {
                        // Update existing user's phone
                        user.phone = phone;
                        await user.save();

                        // Update patient profile phone
                        patientProfile = await PatientProfile.findOne({ user: user._id });
                        if (patientProfile) {
                            patientProfile.phone = phone;
                            await patientProfile.save();
                            console.log('✅ Updated patient profile phone:', patientProfile.phone);
                        } else {
                            // Create patient profile if it doesn't exist
                            try {
                                patientProfile = await PatientProfile.create({
                                    user: user._id,
                                    name: user.name,
                                    email: user.email,
                                    dateOfBirth: null,
                                    countryCode: null,
                                    phone: phone,
                                    emergencyContact: { name: null, phone: null },
                                    medicalHistory: {},
                                    intakeStatus: 'pending',
                                    assignedPsychiatrist: null
                                });
                                console.log('✅ Created missing patient profile for existing user:', patientProfile._id);
                            } catch (profileError) {
                                console.error('❌ Failed to create patient profile for existing user:', profileError);
                            }
                        }
                    }

                    // Handle subscription mode
                    if (session.mode === 'subscription') {
                        console.log('🔄 Processing subscription payment');
                        const subscriptionId = session.subscription;
                        
                        try {
                            const subscription = await stripe.subscriptions.retrieve(subscriptionId);
                            console.log('📋 Subscription details:', JSON.stringify(subscription, null, 2));
                            
                            // Update payment record with subscription and patient details
                            const amountCents = subscription.items.data[0].price.id === 'price_1RmE7QFRtxUdrNGCJ44NM9fJ' ? 7900 : 2000;
                            
                            const paymentUpdate = await Payment.findOneAndUpdate(
                                { stripePaymentIntentId: session.id },
                                {
                                    stripeSubscriptionId: subscriptionId,
                                    status: 'completed',
                                    completedAt: new Date(),
                                    amountCents: amountCents,
                                    patient: patientProfile ? patientProfile._id : undefined,
                                    metadata: {
                                        ...session.metadata,
                                        subscriptionId,
                                        subscriptionStatus: subscription.status,
                                        updatedAt: new Date().toISOString(),
                                        patientId: patientProfile ? patientProfile._id.toString() : undefined,
                                        userId: user ? user._id.toString() : undefined
                                    }
                                },
                                { new: true }
                            );
                            
                            console.log('✅ Payment record updated:', {
                                paymentId: paymentUpdate._id,
                                patientId: patientProfile ? patientProfile._id : 'Not available',
                                userId: user ? user._id : 'Not available'
                            });
                        } catch (subError) {
                            console.error('❌ Error processing subscription:', subError);
                        }
                    }
                } catch (error) {
                    console.error('Error in webhook handler:', error);
                    console.error('Error details:', {
                        name: error.name,
                        message: error.message,
                        stack: error.stack
                    });
                }
                break;
            }

            case 'customer.subscription.updated':
            case 'customer.subscription.deleted': {
                const subscription = event.data.object;
                console.log(`🔄 Webhook: Subscription ${event.type.split('.').pop()}:`, subscription.id);
                
                try {
                    await Payment.findOneAndUpdate(
                        { stripeSubscriptionId: subscription.id },
                        { 
                            status: subscription.status === 'active' ? 'completed' : 'cancelled',
                            metadata: {
                                subscriptionStatus: subscription.status,
                                updatedAt: new Date().toISOString()
                            }
                        }
                    );
                    console.log('✅ Subscription status updated');
                } catch (subError) {
                    console.error('❌ Error updating subscription status:', subError);
                }
                break;
            }

            case 'payment_intent.payment_failed': {
                const paymentIntent = event.data.object;
                console.log('❌ Webhook: Payment failed for intent:', paymentIntent.id);
                
                try {
                    // Update payment status
                    const payment = await Payment.findOneAndUpdate(
                        { 'metadata.paymentIntentId': paymentIntent.id },
                        { 
                            status: 'failed',
                            metadata: {
                                ...paymentIntent.metadata,
                                failedAt: new Date().toISOString()
                            }
                        },
                        { new: true }
                    );

                    // Only update subscription status for subscription payments
                    if (payment && payment.patient && 
                        (payment.type === 'monthly_subscription' || payment.type === 'weekly_subscription')) {
                        await PatientProfile.findByIdAndUpdate(
                            payment.patient,
                            { subscription_status: 'paused' }
                        );
                        console.log('✅ Patient subscription status updated to paused');
                    }

                    console.log('✅ Payment status updated to failed');
                } catch (failError) {
                    console.error('❌ Error updating failed payment status:', failError);
                }
                break;
            }

            default:
                console.log('ℹ️ Unhandled event type:', event.type);
        }

        console.log('✅ Webhook processed successfully');
        res.json({ received: true });
    } catch (err) {
        console.error('❌ Webhook processing error:', err);
        console.error('Error details:', {
            name: err.name,
            message: err.message,
            stack: err.stack
        });
        res.status(500).json({ error: 'Webhook processing failed' });
    }
};

exports.getUserBySessionId = async (req, res) => {
    try {
        const { sessionId } = req.params;
        if (!sessionId) {
            return res.status(400).json({ error: 'Missing sessionId' });
        }
        
        console.log('🔍 Looking up user by session ID:', sessionId);
        
        // Find payment by sessionId - check both fields
        const payment = await Payment.findOne({
            $or: [
                { 'metadata.sessionId': sessionId },
                { stripePaymentIntentId: sessionId }
            ]
        });
        if (!payment) {
            console.log('❌ Payment not found for session:', sessionId);
            return res.status(404).json({ error: 'Payment not found' });
        }
        
        console.log('✅ Payment found:', payment._id);
        
        // Get email from Stripe session
        const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
        const email = stripeSession.customer_details && stripeSession.customer_details.email;
        if (!email) {
            console.log('❌ No email found in Stripe session');
            return res.status(404).json({ error: 'Email not found in Stripe session' });
        }
        
        console.log('📧 Customer email from Stripe:', email);
        
        // Find or create user
        let user = await User.findOne({ email });
        if (!user) {
            console.log('👤 User not found, creating new user...');
            const hashedPassword = await bcrypt.hash('adhd2025', 10);
            user = await User.create({
                name: email.split('@')[0],
                email,
                passwordHash: hashedPassword,
                role: 'patient',
                timezone: 'UTC',
                emailVerified: true
            });
            console.log('✅ User created:', user._id);
            
            // Create patient profile only if role is patient
            if (user.role === 'patient') {
                try {
                    const patientProfile = await PatientProfile.create({
                        user: user._id,
                        name: user.name,
                        email: user.email,
                        dateOfBirth: null,
                        countryCode: null,
                        phone: null,
                        emergencyContact: { name: null, phone: null },
                        medicalHistory: {},
                        intakeStatus: 'pending',
                        assignedPsychiatrist: null
                    });
                    console.log('✅ Patient profile created');

                    // Update the payment with the patient ID
                    await Payment.findOneAndUpdate(
                        { stripePaymentIntentId: sessionId },
                        { patient: patientProfile._id }
                    );
                    console.log('✅ Payment updated with patient ID:', patientProfile._id);
                } catch (profileError) {
                    console.error('❌ Failed to create patient profile:', profileError);
                }
            }
        } else {
            console.log('ℹ️ User already exists:', user._id, 'with role:', user.role);
            // Find patient profile and update payment
            const patientProfile = await PatientProfile.findOne({ user: user._id });
            if (patientProfile) {
                await Payment.findOneAndUpdate(
                    { stripePaymentIntentId: sessionId },
                    { patient: patientProfile._id }
                );
                console.log('✅ Payment updated with existing patient ID:', patientProfile._id);
            }
        }
        
        // Generate tokens (like normal login)
        const access_token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'ADHDRapidCare@2025', { expiresIn: '1h' });
        const refresh_token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_REFRESH_SECRET || 'ADHDRapidCareRefresh@2025', { expiresIn: '7d' });
        
        // Save refresh token to user
        user.refreshToken = refresh_token;
        await user.save();
        
        console.log('🎫 Tokens generated and saved');
        
        // Find the receipt for this payment to include download info
        let receiptDownloadInfo = null;
        try {
            const Receipt = require('../models/Receipt');
            
          
            let recentReceipt = null;
            
            // First try: Find by payment ID (most specific)
            if (payment._id) {
                recentReceipt = await Receipt.findOne({ payment: payment._id });
                console.log('🔍 Receipt found by payment ID:', !!recentReceipt);
            }
            
            // Second try: Find by patient and sort by creation time
            if (!recentReceipt) {
                recentReceipt = await Receipt.findOne({ 
                    patient: user._id 
                }).sort({ createdAt: -1 });
                console.log('🔍 Receipt found by patient ID:', !!recentReceipt);
            }
            
            // Third try: Find by patient and sort by payment date (fallback)
            if (!recentReceipt) {
                recentReceipt = await Receipt.findOne({ 
                    patient: user._id 
                }).sort({ paymentDate: -1 });
                console.log('🔍 Receipt found by payment date:', !!recentReceipt);
            }
            
            if (recentReceipt) {
                console.log('✅ Receipt found:', recentReceipt.receiptNumber);
                
                const crypto = require('crypto');
                const downloadToken = crypto.createHash('sha256')
                    .update(recentReceipt.receiptNumber + (recentReceipt.paymentDate || recentReceipt.createdAt).getTime() + 'ADHD_RAPID_CARE_SECRET')
                    .digest('hex').substring(0, 16);
                
                receiptDownloadInfo = {
                    receiptNumber: recentReceipt.receiptNumber,
                    downloadUrl: `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/receipts/download/${recentReceipt.receiptNumber}/${downloadToken}`,
                    amount: recentReceipt.amountPaid,
                    currency: recentReceipt.currency
                };
                
                console.log('🔗 Receipt download info created:', receiptDownloadInfo);
            } else {
                console.log('❌ No receipt found for user:', user._id);
            }
        } catch (receiptError) {
            console.error('❌ Error fetching receipt info:', receiptError);
        }

        res.json({ 
            access_token,
            refresh_token,
            user: { 
                id: user._id, 
                email: user.email, 
                role: user.role, 
                name: user.name 
            },
            payment: {
                amountCents: payment.amountCents,
                currency: payment.currency,
                completedAt: payment.completedAt,
                invoiceUrl: payment.invoiceUrl
            },
            receipt: receiptDownloadInfo
        });
    } catch (err) {
        console.error('getUserBySessionId error:', err);
        res.status(500).json({ error: 'Failed to get user by session ID' });
    }
};

exports.getPaymentBySessionId = async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    // Find payment by session ID
    const payment = await Payment.findOne({ stripePaymentIntentId: sessionId });
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    // If this is a reschedule payment, get the nurse session to get nurse ID
    if (payment.type === 'reschedule_payment' && payment.metadata?.sessionId) {
      const NurseSession = require('../models/NurseSession');
      const session = await NurseSession.findById(payment.metadata.sessionId);
      if (session) {
        payment.metadata.nurseId = session.nurseId;
      }
    }

    res.json(payment);
  } catch (err) {
    console.error('Error fetching payment by session ID:', err);
    res.status(500).json({ error: 'Failed to fetch payment' });
  }
};

exports.getLatestPaymentForPatient = async (req, res) => {
  try {
    const { userId } = req.params;
    // Find the patient profile for this user
    const patientProfile = await PatientProfile.findOne({ user: userId });
    let payment = null;
    if (patientProfile) {
      // Try to find payment by PatientProfile _id, excluding reschedule payments
      payment = await Payment.findOne({ 
        patient: patientProfile._id,
        type: { $ne: 'reschedule_payment' } // Exclude reschedule payments
      }).sort({ createdAt: -1 });
    }
    // If not found, try to find payment by user _id (legacy or alternate linkage)
    if (!payment) {
      payment = await Payment.findOne({ 
        patient: userId,
        type: { $ne: 'reschedule_payment' } // Exclude reschedule payments
      }).sort({ createdAt: -1 });
    }
    if (!payment) {
      return res.status(404).json({ error: 'No payment found' });
    }
    res.json(payment);
  } catch (err) {
    console.error('Error fetching latest payment:', err);
    res.status(500).json({ error: 'Failed to fetch latest payment' });
  }
};


