const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const Receipt = require('../models/Receipt');
const PatientProfile = require('../models/PatientProfile');
const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.createCheckoutSession = async (req, res) => {
    try {
        const { priceId, successUrl, cancelUrl, bookingData } = req.body;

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
            phone: req.body.phone // Add phone to metadata
        };
        let patientProfile = null;
        if (bookingData) {
            try {
                const parsed = typeof bookingData === 'string' ? JSON.parse(bookingData) : bookingData;
                Object.keys(parsed).forEach(key => {
                    metadata[`booking_${key}`] = typeof parsed[key] === 'object' ? JSON.stringify(parsed[key]) : String(parsed[key]);
                });
                // Try to get userId from bookingData
                if (parsed.patientId) {
                  patientProfile = await PatientProfile.findOne({ user: parsed.patientId });
                }
            } catch (e) {
                metadata.bookingData = typeof bookingData === 'string' ? bookingData : JSON.stringify(bookingData);
            }
        }
        if (req.body.userId && !patientProfile) {
          patientProfile = await PatientProfile.findOne({ user: req.body.userId });
        }
        if (req.body.email) metadata.customer_email = req.body.email;
        if (req.body.name) metadata.customer_name = req.body.name;

        // Determine payment type based on priceId
        let paymentType = 'custom_price'; // default
        let isSubscription = false;
        
        // Map specific price IDs to subscription types
        if (priceId === 'price_1RmE7QFRtxUdrNGCJ44NM9fJ') {
            paymentType = 'monthly_subscription';
            isSubscription = true;
        } else if (priceId === 'price_1RnJRDFRtxUdrNGCKCvbUIug') {
            paymentType = 'weekly_subscription';
            isSubscription = true;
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
            }
        };

        // For subscriptions, add additional configuration
        if (isSubscription) {
            // Optional: Collect billing address for subscriptions
            // sessionConfig.billing_address_collection = 'required';
            
            // Note: automatic_tax requires business address to be configured in Stripe dashboard
            // sessionConfig.automatic_tax = { enabled: true };
        }

        const session = await stripe.checkout.sessions.create(sessionConfig);
        
        // Update session metadata with sessionId
        metadata.sessionId = session.id;
        await stripe.checkout.sessions.update(session.id, { metadata });
        
        // Save payment record
        await Payment.create({
            patient: patientProfile ? patientProfile._id : undefined,
            amountCents: null, // Stripe price handles amount
            currency: 'AUD',
            type: paymentType, // Use specific payment type (monthly_subscription, weekly_subscription, or custom_price)
            stripePaymentIntentId: session.id,
            status: 'pending',
            metadata: metadata
        });
        
                        console.log(`✅ ${paymentType} checkout session created successfully: ${session.id}`);
        
        return res.json({
            url: session.url,
            sessionId: session.id
        });
    } catch (err) {
        console.error('[Stripe Checkout Error]', err.message);
        console.error('Full error:', err);
        
        // More specific error messages
        let errorMessage = 'Failed to create checkout session';
        if (err.message.includes('No such price')) {
            errorMessage = 'Invalid pricing plan selected. Please try again or contact support.';
        } else if (err.message.includes('API key')) {
            errorMessage = 'Payment system configuration error. Please contact support.';
        }
        
        res.status(500).json({ 
            error: errorMessage,
            details: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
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

                    // Rest of the existing webhook code for other payment types
                    if (!phone) {
                        console.error('❌ No phone number found in session data');
                        return;
                    }

                    // Check if user exists
                    let user = await User.findOne({ email });
                    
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
                                const patientProfile = await PatientProfile.create({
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
                        const patientProfile = await PatientProfile.findOne({ user: user._id });
                        if (patientProfile) {
                            patientProfile.phone = phone;
                            await patientProfile.save();
                            console.log('✅ Updated patient profile phone:', patientProfile.phone);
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

                // Handle different session modes
                if (session.mode === 'subscription') {
                    console.log('🔄 Processing subscription checkout session');
                    
                    // For subscriptions, we get subscription_id instead of payment_intent
                    const subscriptionId = session.subscription;
                    let subscription = null;
                    
                    try {
                        subscription = await stripe.subscriptions.retrieve(subscriptionId);
                        console.log('📋 Subscription details:', JSON.stringify(subscription, null, 2));
                    } catch (e) {
                        console.error('❌ Failed to fetch subscription:', e.message);
                    }

                    const email = session.customer_details?.email;
                    const name = session.customer_details?.name || email?.split('@')[0];
                    const amountPaid = subscription ? subscription.items.data[0].price.unit_amount : null;
                    const currency = subscription ? subscription.currency : 'aud';
                    
                    // Determine subscription type from price ID
                    let subscriptionType = 'subscription';
                    let serviceDescription = 'Subscription payment received';
                    if (subscription?.items?.data[0]?.price?.id === 'price_1RmE7QFRtxUdrNGCJ44NM9fJ') {
                        subscriptionType = 'Monthly Subscription';
                        serviceDescription = 'Monthly subscription payment received - ADHD Care Plan';
                    } else if (subscription?.items?.data[0]?.price?.id === 'price_1RmE92FRtxUdrNGCCmFVCyyj') {
                        subscriptionType = 'Weekly Subscription';
                        serviceDescription = 'Weekly subscription payment received - ADHD Care Plan';
                    }

                    console.log('📧 Customer email:', email);
                    console.log('👤 Customer name:', name);
                    console.log('💵 Subscription amount:', amountPaid);
                    console.log('💱 Currency:', currency);

                    if (!email) {
                        console.log('⚠️ No email found in session.customer_details');
                        break;
                    }

                    // Check if user exists
                    console.log('🔍 Checking if user exists...');
                    let user = await User.findOne({ email });
                    console.log('User found:', user ? 'Yes' : 'No');

                    if (!user) {
                        console.log(`👤 Creating new user for ${email}`);

                        try {
                            const hashedPassword = await bcrypt.hash('adhd2025', 10);
                            console.log('🔐 Password hashed');
                            
                            user = await User.create({
                                name,
                                email,
                                passwordHash: hashedPassword,
                                role: 'patient',
                                timezone: 'UTC',
                                emailVerified: true,
                                phone: session.metadata?.phone || session.custom_fields?.find(f => f.key === 'phone')?.text?.value
                            });
                            console.log('✅ User created successfully:', user._id);

                            // Create patient profile only if role is patient
                            if (user.role === 'patient') {
                                try {
                                    await PatientProfile.create({
                                        user: user._id,
                                        name: user.name,
                                        email: user.email,
                                        dateOfBirth: null,
                                        countryCode: null,
                                        phone: user.phone,
                                        emergencyContact: { name: null, phone: null },
                                        medicalHistory: {},
                                        intakeStatus: 'pending',
                                        assignedPsychiatrist: null
                                    });
                                    console.log(`✅ Patient profile created for user ${email}`);
                                } catch (profileError) {
                                    console.error('❌ Failed to create patient profile:', profileError);
                                }
                            }
                        } catch (userError) {
                            console.error('❌ Failed to create user:', userError);
                        }
                    } else {
                        console.log(`ℹ️ User already exists for email: ${email} with role: ${user.role}`);
                    }

                    // Update payment record for subscription
                    try {
                        console.log('💰 Updating payment record for subscription...');
                        let patientProfile = null;
                        if (user) {
                            patientProfile = await PatientProfile.findOne({ user: user._id });
                        }
                        
                        const updatedPayment = await Payment.findOneAndUpdate(
                            { stripePaymentIntentId: session.id },
                            {
                                stripeSubscriptionId: subscriptionId, // Store subscription ID in dedicated field
                                status: 'completed',
                                completedAt: new Date(),
                                amountCents: amountPaid,
                                currency: currency,
                                metadata: {
                                    ...session.metadata,
                                    subscriptionId: subscriptionId,
                                    completedAt: new Date().toISOString(),
                                    amountPaid,
                                    currency,
                                    mode: 'subscription',
                                    customerEmail: email,
                                    customerName: name,
                                    subscriptionType: subscription?.items?.data[0]?.price?.id === 'price_1RmE7QFRtxUdrNGCJ44NM9fJ' ? 'monthly_subscription' : 'weekly_subscription'
                                },
                                patient: patientProfile ? patientProfile._id : undefined
                            },
                            { new: true }
                        );
                        console.log('✅ Payment record updated successfully for subscription');

                        // Generate receipt for subscription payment
                        if (updatedPayment && user) {
                            try {
                                // Generate unique receipt number
                                const timestamp = Date.now().toString().slice(-8);
                                const random = Math.random().toString(36).substring(2, 4).toUpperCase();
                                const receiptNumber = `PC-${timestamp}-${random}`;
                                
                                // Generate secure download token
                                const crypto = require('crypto');
                                const tempDate = new Date();
                                const downloadToken = crypto.createHash('sha256')
                                    .update(receiptNumber + tempDate.getTime() + 'ADHD_RAPID_CARE_SECRET')
                                    .digest('hex').substring(0, 16);
                                
                                const downloadUrl = `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/receipts/download/${receiptNumber}/${downloadToken}`;
                                
                                // Convert amount from cents to dollars
                                const amountInDollars = amountPaid / 100;
                                console.log('💰 Subscription receipt amount (dollars):', amountInDollars);

                                const receipt = await Receipt.create({
                                    patient: user._id,
                                    payment: updatedPayment._id,
                                    receiptNumber: receiptNumber,
                                    receiptType: 'payment_confirmation',
                                    amountPaid: amountInDollars,
                                    currency: currency.toUpperCase(),
                                    paymentMethod: 'Card',
                                    paymentDate: new Date(),
                                    serviceDescription: serviceDescription,
                                    patientName: name,
                                    emailAddress: email,
                                    transactionId: subscriptionId,
                                    includeDisclaimer: true,
                                    disclaimerText: 'This is a subscription payment confirmation. Official receipt for Medicare and other claims will be issued after your consultation is completed.',
                                    status: 'generated',
                                    pdfUrl: downloadUrl 
                                });
                                
                                console.log('✅ Subscription receipt created:', receipt.receiptNumber);
                                
                                // Send email with receipt
                                try {
                                    const receiptController = require('./receiptController');
                                    await receiptController.emailReceiptToPatient(
                                        { 
                                            params: { receiptId: receipt._id },
                                            body: { downloadUrl } 
                                        },
                                        { json: () => {}, status: () => ({ json: () => {} }) }
                                    );
                                    console.log('📧 Subscription payment confirmation email sent successfully');
                                } catch (emailError) {
                                    console.error('❌ Failed to send subscription receipt email:', emailError);
                                }
                                
                            } catch (receiptError) {
                                console.error('❌ Failed to create subscription receipt:', receiptError);
                            }
                        }
                    } catch (paymentError) {
                        console.error('❌ Error updating payment record for subscription:', paymentError);
                    }

                } else if (session.mode === 'payment') {
                    console.log('💳 Processing one-time payment checkout session');

                    // Fetch payment intent for more details
                    let paymentIntent;
                    try {
                        paymentIntent = await stripe.paymentIntents.retrieve(session.payment_intent);
                    } catch (e) {
                        console.error('❌ Failed to fetch payment intent:', e.message);
                    }

                    const email = session.customer_details?.email;
                    const name = session.customer_details?.name || email?.split('@')[0];
                    const amountPaid = paymentIntent ? paymentIntent.amount_received : null;
                    const currency = paymentIntent ? paymentIntent.currency : null;
                    const invoiceUrl = session.invoice_url || (paymentIntent && paymentIntent.charges?.data[0]?.receipt_url);

                    console.log('📧 Customer email:', email);
                    console.log('👤 Customer name:', name);
                    console.log('💵 Amount paid:', amountPaid);
                    console.log('💱 Currency:', currency);
                    console.log('🧾 Invoice URL:', invoiceUrl);

                    if (!email) {
                        console.log('⚠️ No email found in session.customer_details');
                        console.log('Customer details:', session.customer_details);
                        break;
                    }

                    // Check if user exists
                    console.log('🔍 Checking if user exists...');
                    let user = await User.findOne({ email });
                    console.log('User found:', user ? 'Yes' : 'No');

                        if (!user) {
                        console.log(`👤 Creating new user for ${email}`);

                        try {
                            const hashedPassword = await bcrypt.hash('adhd2025', 10);
                            console.log('🔐 Password hashed');
                            
                            user = await User.create({
                                name,
                                email,
                                passwordHash: hashedPassword,
                                role: 'patient',
                                timezone: 'UTC',
                                emailVerified: true,
                                phone: session.metadata?.phone || session.custom_fields?.find(f => f.key === 'phone')?.text?.value
                            });
                            console.log('✅ User created successfully:', user._id);

                            // Create patient profile only if role is patient
                            if (user.role === 'patient') {
                                try {
                                    await PatientProfile.create({
                                        user: user._id,
                                        name: user.name,
                                        email: user.email,
                                        dateOfBirth: null,
                                        countryCode: null,
                                        phone: user.phone,
                                        emergencyContact: { name: null, phone: null },
                                        medicalHistory: {},
                                        intakeStatus: 'pending',
                                        assignedPsychiatrist: null
                                    });
                                    console.log(`✅ Patient profile created for user ${email}`);
                                } catch (profileError) {
                                    console.error('❌ Failed to create patient profile:', profileError);
                                    console.error('Profile error details:', {
                                        name: profileError.name,
                                        message: profileError.message,
                                        code: profileError.code
                                    });
                                }
                            }
                        } catch (userError) {
                            console.error('❌ Failed to create user:', userError);
                            console.error('User error details:', {
                                name: userError.name,
                                message: userError.message,
                                code: userError.code,
                                keyValue: userError.keyValue
                            });
                        }
                    } else {
                        console.log(`ℹ️ User already exists for email: ${email} with role: ${user.role}`);
                    }

                    // Generate JWT token for auto-login
                    let token = null;
                    if (user) {
                        token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'ADHDRapidCare@2025', { expiresIn: '7d' });
                    }

                    // Update payment record
                    try {
                        console.log('💰 Updating payment record...');
                        // Find patient profile for user
                        let patientProfile = null;
                        if (user) {
                          patientProfile = await PatientProfile.findOne({ user: user._id });
                        }
                        const updatedPayment = await Payment.findOneAndUpdate(
                            { stripePaymentIntentId: session.id },
                            {
                                stripePaymentIntentId: session.payment_intent,
                                status: 'completed',
                                completedAt: new Date(),
                                invoiceUrl: invoiceUrl,
                                amountCents: amountPaid,
                                currency: currency,
                                customerEmail: email,
                                customerName: name,
                                metadata: {
                                    ...session.metadata,
                                    paymentIntentId: session.payment_intent,
                                    completedAt: new Date().toISOString(),
                                    amountPaid,
                                    currency,
                                    invoiceUrl
                                },
                                patient: patientProfile ? patientProfile._id : undefined
                            },
                            { new: true }
                        );
                        console.log('✅ Payment record updated successfully');

                        // Generate Type 1 Receipt (Payment Confirmation)
                        if (updatedPayment && user && patientProfile) {
                            try {
                               
                                
                                // Get payment method details from Stripe
                                let paymentMethodDetails = 'Card';
                                let transactionId = session.payment_intent;
                                
                                try {
                                    if (paymentIntent && paymentIntent.charges?.data[0]) {
                                        const charge = paymentIntent.charges.data[0];
                                        transactionId = charge.id;
                                        
                                        // Determine payment method
                                        if (charge.payment_method_details) {
                                            const methodType = charge.payment_method_details.type;
                                            if (methodType === 'card') {
                                                const cardBrand = charge.payment_method_details.card?.brand || 'Card';
                                                paymentMethodDetails = cardBrand.charAt(0).toUpperCase() + cardBrand.slice(1) + ' Card';
                                            } else if (methodType === 'afterpay_clearpay') {
                                                paymentMethodDetails = 'Afterpay';
                                            } else {
                                                paymentMethodDetails = methodType.charAt(0).toUpperCase() + methodType.slice(1);
                                            }
                                        }
                                    }
                                } catch (methodError) {
                                    console.error('❌ Error getting payment method details:', methodError);
                                }
                                
                                // Generate unique receipt number
                                const timestamp = Date.now().toString().slice(-8);
                                const random = Math.random().toString(36).substring(2, 4).toUpperCase();
                                const receiptNumber = `PC-${timestamp}-${random}`;
                                
                                // Generate secure download token first
                                const crypto = require('crypto');
                                const tempDate = new Date();
                                const downloadToken = crypto.createHash('sha256')
                                    .update(receiptNumber + tempDate.getTime() + 'ADHD_RAPID_CARE_SECRET')
                                    .digest('hex').substring(0, 16);
                                
                                const downloadUrl = `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/receipts/download/${receiptNumber}/${downloadToken}`;
                                
                                // Convert amount from cents to dollars (Stripe amounts are in cents)
                                let amountInDollars = amountPaid / 100;
                                
                                // For subscription payments, use the subscription amount directly
                                if (session.mode === 'subscription') {
                                    // Subscription amounts from Stripe are already in cents, convert to dollars
                                    console.log('💰 Subscription payment amount (cents):', amountPaid);
                                    amountInDollars = amountPaid / 100;
                                } else {
                                    // For one-time payments, handle legacy correction if needed
                                    console.log('💰 One-time payment amount (cents):', amountPaid);
                                    amountInDollars = amountPaid / 100;
                                    
                                    // Only apply legacy fix for specific old ADHD assessment amount
                                    if (Math.abs(amountInDollars - 13.99) < 0.01) {
                                        console.log('🔧 Applying legacy ADHD Assessment correction from $13.99 to $1,399.00');
                                        amountInDollars = 1399.00;
                                    }
                                }
                                
                                console.log('💰 Final receipt amount (dollars):', amountInDollars);

                                // Determine service description based on payment intent metadata or session
                                let serviceDescription = 'Payment received for ADHD Assessment Package';
                                if (session.metadata && session.metadata.priceId) {
                                    if (session.metadata.priceId === 'price_1RmE7QFRtxUdrNGCJ44NM9fJ') {
                                        serviceDescription = 'Monthly subscription payment received - ADHD Care Plan';
                                    } else if (session.metadata.priceId === 'price_1RmE92FRtxUdrNGCCmFVCyyj') {
                                        serviceDescription = 'Weekly subscription payment received - ADHD Care Plan';
                                    }
                                }

                                const receipt = await Receipt.create({
                                    patient: user._id,
                                    payment: updatedPayment._id,
                                    receiptNumber: receiptNumber,
                                    receiptType: 'payment_confirmation',
                                    amountPaid: amountInDollars,
                                    currency: currency.toUpperCase(),
                                    paymentMethod: paymentMethodDetails,
                                    paymentDate: new Date(),
                                    serviceDescription: serviceDescription,
                                    patientName: name,
                                    emailAddress: email,
                                    transactionId: transactionId,
                                    includeDisclaimer: true,
                                    disclaimerText: 'Official receipt for Medicare and other claims will be issued after your consultation is completed.',
                                    status: 'generated',
                                    pdfUrl: downloadUrl 
                                });
                              
                                
                                // Send email with receipt
                                try {
                                    const receiptController = require('./receiptController');
                                    await receiptController.emailReceiptToPatient(
                                        { 
                                            params: { receiptId: receipt._id },
                                            body: { downloadUrl } 
                                        },
                                        { json: () => {}, status: () => ({ json: () => {} }) }
                                    );
                                    console.log('📧 Payment confirmation email sent successfully');
                                } catch (emailError) {
                                    console.error('❌ Failed to send receipt email:', emailError);
                                }
                                
                            } catch (receiptError) {
                                console.error('❌ Failed to create Type 1 receipt:', receiptError);
                            }
                        }
                    } catch (paymentError) {
                        console.error('❌ Error updating payment record:', paymentError);
                    }
                }

                break;
            }
            
            case 'customer.subscription.updated':
            case 'customer.subscription.deleted': {
                const subscription = event.data.object;
                console.log(`🔄 Webhook: Subscription ${event.type.split('.').pop()}:`, subscription.id);
                
                // Update payment record with subscription status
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
                break;
            }
            
            case 'payment_intent.payment_failed':
                const paymentIntent = event.data.object;
                console.log('❌ Webhook: Payment failed for intent:', paymentIntent.id);
                
                // Find payment by session ID in metadata and update status
                await Payment.findOneAndUpdate(
                    { 'metadata.paymentIntentId': paymentIntent.id },
                    { 
                        status: 'failed',
                        metadata: {
                            ...paymentIntent.metadata,
                            failedAt: new Date().toISOString()
                        }
                    }
                );
                break;
                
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
        
        // Find payment by sessionId
        const payment = await Payment.findOne({ 'metadata.sessionId': sessionId });
        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }
        
        console.log('✅ Payment found:', payment._id);
        
        // Get email from Stripe session
        const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
        const email = stripeSession.customer_details && stripeSession.customer_details.email;
        if (!email) {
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
                    await PatientProfile.create({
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
                } catch (profileError) {
                    console.error('❌ Failed to create patient profile:', profileError);
                }
            }
        } else {
            console.log('ℹ️ User already exists:', user._id, 'with role:', user.role);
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


