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
            customer_email: email,
            // custom_fields: [
            //     {
            //         key: 'date_of_birth',
            //         label: {
            //             type: 'custom',
            //             custom: 'Date of Birth (dd-mm-yyyy)'
            //         },
            //         type: 'text',
            //         optional: false
            //     }
            // ]
        };

        const session = await stripe.checkout.sessions.create(sessionConfig);
        
        // Update session metadata with sessionId and date of birth
        metadata.sessionId = session.id;
        await stripe.checkout.sessions.update(session.id, { metadata });
        
        // Create payment record
        const payment = await Payment.create({
            patient: patientProfile ? patientProfile._id : undefined,
            amountCents: isSubscription ? (priceId === 'price_1RmE7QFRtxUdrNGCJ44NM9fJ' ? 7900 : 2000) : null,
            currency: 'AUD',
            type: paymentType,
            stripeCheckoutSessionId: session.id,
            status: 'pending',
            metadata: {
                ...metadata,
                sessionId: session.id,
                paymentIntentId: null,
                clientSecret: null,
                subscriptionType: metadata.subscriptionType,
                userId: metadata.userId // Make sure we store userId in metadata
            }
        });

        console.log('Payment record created:', {
            id: payment._id,
            status: payment.status,
            sessionId: session.id,
            metadata: {
                ...payment.metadata,
                customerEmail: 'REDACTED',
                phone: 'REDACTED'
            }
        });

        // If this is a patient's first payment, set their subscription status to pending
        if (patientProfile) {
            await PatientProfile.findByIdAndUpdate(
                patientProfile._id,
                { subscription_status: 'pending' },
                { new: true }
            );
        }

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
                    if (session.metadata?.subscriptionType?.includes('subscription') && 
                        !session.metadata?.type?.includes('reschedule_payment')) {
                        
                        try {
                            // Find payment by checkout session ID
                            const payment = await Payment.findOne({ stripeCheckoutSessionId: session.id });
                            
                            if (!payment) {
                                console.log('❌ Payment not found for session:', session.id);
                                return;
                            }

                            // Find patient profile by email or userId
                            const email = session.customer_details?.email;
                            const userId = session.metadata?.userId;
                            
                            let patientProfile = await PatientProfile.findOne({
                                $or: [
                                    { email: email },
                                    { user: userId }
                                ]
                            });

                            console.log('Found patient profile:', patientProfile ? {
                                id: patientProfile._id,
                                email: patientProfile.email,
                                user: patientProfile.user
                            } : 'Not found');

                            if (patientProfile) {
                                // Update payment with patient ID if not set
                                if (!payment.patient) {
                                    const updatedPayment = await Payment.findByIdAndUpdate(
                                        payment._id,
                                        { 
                                            patient: patientProfile._id,
                                            metadata: {
                                                ...payment.metadata,
                                                patientId: patientProfile._id.toString()
                                            }
                                        },
                                        { new: true }
                                    );
                                    console.log('✅ Linked payment to patient:', {
                                        paymentId: updatedPayment._id,
                                        patientId: patientProfile._id
                                    });
                                }

                                // Update subscription status for subscription payments
                                if (payment.type === 'monthly_subscription' || payment.type === 'weekly_subscription') {
                                    const updatedPatient = await PatientProfile.findByIdAndUpdate(
                                        patientProfile._id,
                                        { subscription_status: 'active' },
                                        { new: true }
                                    );
                                    console.log('✅ Updated subscription status:', {
                                        patientId: updatedPatient._id,
                                        status: updatedPatient.subscription_status
                                    });
                                }
                            } else {
                                console.log('❌ No patient profile found for:', {
                                    email: email,
                                    userId: userId
                                });
                            }
                        } catch (error) {
                            console.error('Error updating patient and payment:', error);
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
                        // Get DOB from custom fields
                        const dobField = session.custom_fields?.find(field => field.key === 'date_of_birth')?.text?.value;
                        
                        if (!dobField) {
                            console.error('❌ No date of birth found in session data');
                            throw new Error('Date of birth is required');
                        }

                        // Validate format (dd-mm-yyyy)
                        const dateRegex = /^(\d{2})-(\d{2})-(\d{4})$/;
                        const match = dobField.match(dateRegex);
                        
                        if (!match) {
                            console.error('❌ Invalid date format:', dobField);
                            throw new Error('Please enter date in dd-mm-yyyy format');
                        }

                        const [_, day, month, year] = match;
                        
                        // Create date string in YYYY-MM-DD format for proper Date parsing
                        const dateString = `${year}-${month}-${day}`;
                        const parsedDOB = new Date(dateString);
                        
                        // Additional validations
                        if (isNaN(parsedDOB.getTime())) {
                            console.error('❌ Invalid date:', dateString);
                            throw new Error('Please enter a valid date');
                        }

                        // Validate day range for the specific month
                        const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
                        if (parseInt(day) > daysInMonth) {
                            console.error('❌ Invalid day for month:', { day, month, year, daysInMonth });
                            throw new Error(`Invalid day for the selected month (max ${daysInMonth} days)`);
                        }

                        // Validate age range (must be between 18 and 120 years old)
                        const today = new Date();
                        const age = today.getFullYear() - parsedDOB.getFullYear();
                        const monthDiff = today.getMonth() - parsedDOB.getMonth();
                        const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < parsedDOB.getDate()) 
                            ? age - 1 : age;

                        if (actualAge < 18 || actualAge > 120) {
                            console.error('❌ Invalid age:', actualAge);
                            throw new Error('Age must be between 18 and 120 years');
                        }

                        console.log('👤 User not found, creating new user...');
                        const hashedPassword = await bcrypt.hash('adhd2025', 10);
                        user = await User.create({
                            name,
                            email,
                            passwordHash: hashedPassword,
                            role: 'patient',
                            timezone: 'UTC',
                            emailVerified: true,
                            phone: phone, // Phone is already in international format from Stripe
                            dateOfBirth: parsedDOB
                        });
                        console.log('✅ User created with phone:', phone);

                        // Create patient profile
                        if (user.role === 'patient') {
                            try {
                                patientProfile = await PatientProfile.create({
                                    user: user._id,
                                    name: user.name,
                                    email: user.email,
                                    dateOfBirth: parsedDOB, // Use the same parsedDOB that was used for User
                                    countryCode: null,
                                    phone: phone, // Phone is already in international format from Stripe
                                    emergencyContact: { name: null, phone: null },
                                    medicalHistory: {},
                                    intakeStatus: 'pending',
                                    assignedPsychiatrist: null
                                });
                                console.log('✅ Patient profile created with phone:', patientProfile.phone);

                                // Link payment to the newly created patient profile
                                const payment = await Payment.findOne({ stripeCheckoutSessionId: session.id });
                                if (payment) {
                                    await Payment.findByIdAndUpdate(
                                        payment._id,
                                        { 
                                            patient: patientProfile._id,
                                            metadata: {
                                                ...payment.metadata,
                                                patientId: patientProfile._id.toString()
                                            }
                                        }
                                    );
                                    console.log('✅ Linked payment to new patient:', patientProfile._id);

                                    // Update subscription status if this is a subscription payment
                                    if (payment.type === 'monthly_subscription' || payment.type === 'weekly_subscription') {
                                        await PatientProfile.findByIdAndUpdate(
                                            patientProfile._id,
                                            { subscription_status: 'active' }
                                        );
                                        console.log('✅ Updated subscription status to active for new patient');
                                    }
                                }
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
                                    dateOfBirth: user.dateOfBirth, // Use the DOB from the user model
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
                            
                            // Find payment by checkout session ID
                            const payment = await Payment.findOne({ stripeCheckoutSessionId: session.id });
                            
                            if (payment) {
                                // Update payment record with subscription details
                            const paymentUpdate = await Payment.findByIdAndUpdate(
                                payment._id,
                                {
                                    stripeSubscriptionId: subscriptionId,
                                    status: 'completed',
                                    completedAt: new Date(),
                                    metadata: {
                                        ...payment.metadata,
                                        subscriptionId,
                                        subscriptionStatus: subscription.status,
                                        updatedAt: new Date().toISOString()
                                    }
                                },
                                { new: true }
                            );
                            
                            console.log('✅ Payment record updated:', {
                                paymentId: paymentUpdate._id,
                                    status: paymentUpdate.status,
                                    subscriptionId: paymentUpdate.stripeSubscriptionId
                            });
                            } else {
                                console.error('❌ Payment not found for session:', session.id);
                            }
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

            case 'checkout.session.expired':
            case 'payment_intent.payment_failed':
            case 'charge.failed': {
                const session = event.data.object;
                const paymentIntentId = session.payment_intent || session.id;
                const customerEmail = session.billing_details?.email || session.customer_details?.email;

                console.log('❌ Payment failed event:', {
                    type: event.type,
                    id: session.id,
                    paymentIntent: paymentIntentId,
                    email: customerEmail
                });

                try {
                    // Find the most recent pending payment
                    const payment = await Payment.findOne({
                        status: 'pending'
                    }).sort({ createdAt: -1 });

                    if (!payment) {
                        console.log('❌ No pending payment found');
                        return;
                    }

                    console.log('Found pending payment:', {
                        id: payment._id,
                        type: payment.type,
                        patient: payment.patient,
                        status: payment.status,
                        metadata: payment.metadata
                    });

                    // Find patient by email if payment doesn't have patient ID
                    if (!payment.patient && customerEmail) {
                        const patientProfile = await PatientProfile.findOne({ email: customerEmail });
                        if (patientProfile) {
                            // Link payment to patient
                            await Payment.findByIdAndUpdate(
                                payment._id,
                                { 
                                    patient: patientProfile._id,
                                    metadata: {
                                        ...payment.metadata,
                                        patientId: patientProfile._id.toString()
                                    }
                                }
                            );
                            console.log('✅ Linked payment to existing patient:', patientProfile._id);
                            payment.patient = patientProfile._id; // Update local payment object
                        }
                    }

                    // Update payment status
                    await Payment.findByIdAndUpdate(
                        payment._id,
                        { 
                            status: 'failed',
                            stripePaymentIntentId: paymentIntentId,
                            metadata: {
                                ...payment.metadata,
                                failedAt: new Date().toISOString(),
                                paymentIntentId: paymentIntentId
                            }
                        }
                    );
                    console.log('✅ Updated payment status to failed');

                    // Update patient subscription status if we have a patient ID
                    if (payment.patient && 
                        (payment.type === 'monthly_subscription' || payment.type === 'weekly_subscription')) {
                        await PatientProfile.findByIdAndUpdate(
                            payment.patient,
                            { subscription_status: 'paused' }
                        );
                        console.log('✅ Updated subscription status to paused for patient:', payment.patient);
                    }
                } catch (error) {
                    console.error('Error updating payment status:', error);
                }
                break;
            }

            case 'customer.subscription.deleted':
            case 'customer.subscription.canceled': {
                const subscription = event.data.object;
                console.log(`🔄 Webhook: Subscription ${event.type.split('.').pop()}:`, subscription.id);

                // Find payment by subscription ID
                const payment = await Payment.findOne({ stripeSubscriptionId: subscription.id });
                if (!payment) {
                    console.log('❌ No payment found for subscription:', subscription.id);
                    return res.json({ received: true });
                }

                // Find patient profile
                const patientProfile = await PatientProfile.findById(payment.patient);
                if (!patientProfile) {
                    console.log('❌ No patient profile found for payment:', payment._id);
                    return res.json({ received: true });
                }

                console.log('Found records to update:', {
                    paymentId: payment._id,
                    patientId: patientProfile._id,
                    currentStatus: patientProfile.subscription_status
                });

                // Update payment status
                await Payment.findByIdAndUpdate(
                    payment._id,
                    { 
                        status: 'cancelled',
                        metadata: {
                            ...payment.metadata,
                            cancelledAt: new Date().toISOString(),
                            previousStatus: payment.status,
                            stripeStatus: subscription.status,
                            cancelReason: subscription.cancellation_details?.reason || 'Subscription cancelled'
                        }
                    }
                );

                // Update patient profile status
                await PatientProfile.findByIdAndUpdate(
                    patientProfile._id,
                    { subscription_status: 'cancelled' }
                );

                console.log('✅ Successfully updated payment and profile status to cancelled');
                break;
            }

            case 'customer.subscription.updated': {
                const subscription = event.data.object;
                console.log('🔄 Webhook: Subscription updated:', subscription.id);

                // Find payment by subscription ID
                const payment = await Payment.findOne({ stripeSubscriptionId: subscription.id });
                if (!payment) {
                    console.log('❌ No payment found for subscription:', subscription.id);
                    return res.json({ received: true });
                }

                // Find patient profile
                const patientProfile = await PatientProfile.findById(payment.patient);
                if (!patientProfile) {
                    console.log('❌ No patient profile found for payment:', payment._id);
                    return res.json({ received: true });
                }

                console.log('Processing subscription update:', {
                    cancel_at_period_end: subscription.cancel_at_period_end,
                    status: subscription.status,
                    current_period_end: new Date(subscription.current_period_end * 1000)
                });

                // Handle cancellation at period end
                if (subscription.cancel_at_period_end) {
                    await Payment.findByIdAndUpdate(
                        payment._id,
                        {
                            status: 'cancellation_pending',
                            metadata: {
                                ...payment.metadata,
                                currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
                                stripeStatus: subscription.status
                            }
                        }
                    );

                    await PatientProfile.findByIdAndUpdate(
                        patientProfile._id,
                        { subscription_status: 'cancellation_pending' }
                    );

                    console.log('✅ Updated status to cancellation_pending');
                }

                // Handle other status changes
                if (subscription.status === 'unpaid' || subscription.status === 'past_due') {
                    await Payment.findByIdAndUpdate(
                        payment._id,
                        {
                            status: 'failed',
                            metadata: {
                                ...payment.metadata,
                                stripeStatus: subscription.status,
                                lastFailedAt: new Date().toISOString()
                            }
                        }
                    );

                    await PatientProfile.findByIdAndUpdate(
                        patientProfile._id,
                        { subscription_status: 'cancelled' }
                    );

                    console.log('✅ Updated status to failed/cancelled due to payment issues');
                }

                console.log('✅ Subscription status updated');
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
            // Get DOB from custom fields or metadata
            const dobField = session.custom_fields?.find(field => field.key === 'date_of_birth')?.value;
            
            if (!dobField) {
                console.error('❌ No date of birth found in session data');
                throw new Error('Date of birth is required');
            }

            // Validate format (dd-mm-yyyy)
            const dateRegex = /^(\d{2})-(\d{2})-(\d{4})$/;
            const match = dobField.match(dateRegex);
            
            if (!match) {
                console.error('❌ Invalid date format:', dobField);
                throw new Error('Please enter date in dd-mm-yyyy format');
            }

            const [_, day, month, year] = match;
            
            // Create date string in YYYY-MM-DD format for proper Date parsing
            const dateString = `${year}-${month}-${day}`;
            const parsedDOB = new Date(dateString);
            
            // Additional validations
            if (isNaN(parsedDOB.getTime())) {
                console.error('❌ Invalid date:', dateString);
                throw new Error('Please enter a valid date');
            }

            // Validate day range for the specific month
            const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
            if (parseInt(day) > daysInMonth) {
                console.error('❌ Invalid day for month:', { day, month, year, daysInMonth });
                throw new Error(`Invalid day for the selected month (max ${daysInMonth} days)`);
            }

            // Validate age range (must be between 18 and 120 years old)
            const today = new Date();
            const age = today.getFullYear() - parsedDOB.getFullYear();
            const monthDiff = today.getMonth() - parsedDOB.getMonth();
            const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < parsedDOB.getDate()) 
                ? age - 1 : age;

            if (actualAge < 18 || actualAge > 120) {
                console.error('❌ Invalid age:', actualAge);
                throw new Error('Age must be between 18 and 120 years');
            }

            console.log('👤 User not found, creating new user...');
            const hashedPassword = await bcrypt.hash('adhd2025', 10);
            user = await User.create({
                name: email.split('@')[0],
                email,
                passwordHash: hashedPassword,
                role: 'patient',
                timezone: 'UTC',
                emailVerified: true,
                dateOfBirth: parsedDOB
            });
            console.log('✅ User created:', user._id);
            
            // Create patient profile only if role is patient
            if (user.role === 'patient') {
                                    try {
                        // Get DOB from custom fields or metadata
                        const dobField = session.custom_fields?.find(field => field.key === 'date_of_birth')?.text?.value;
                        
                        if (!dobField) {
                            console.error('❌ No date of birth found in session data');
                            throw new Error('Date of birth is required');
                        }

                        // Validate format (dd-mm-yyyy)
                        const dateRegex = /^(\d{2})-(\d{2})-(\d{4})$/;
                        const match = dobField.match(dateRegex);
                        
                                    if (!match) {
                console.error('❌ Invalid date format:', dobField);
                throw new Error('Please enter date in dd-mm-yyyy format');
            }

                        const [_, day, month, year] = match;
                        
                        // Create date string in YYYY-MM-DD format for proper Date parsing
                        const dateString = `${year}-${month}-${day}`;
                        const parsedDOB = new Date(dateString);
                        
                        // Additional validations
                        if (isNaN(parsedDOB.getTime())) {
                            console.error('❌ Invalid date:', dateString);
                            throw new Error('Please enter a valid date');
                        }

                        // Validate day range for the specific month
                        const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
                        if (parseInt(day) > daysInMonth) {
                            console.error('❌ Invalid day for month:', { day, month, year, daysInMonth });
                            throw new Error(`Invalid day for the selected month (max ${daysInMonth} days)`);
                        }

                        // Validate age range (must be between 18 and 120 years old)
                        const today = new Date();
                        const age = today.getFullYear() - parsedDOB.getFullYear();
                        const monthDiff = today.getMonth() - parsedDOB.getMonth();
                        const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < parsedDOB.getDate()) 
                            ? age - 1 : age;

                        if (actualAge < 18 || actualAge > 120) {
                            console.error('❌ Invalid age:', actualAge);
                            throw new Error('Age must be between 18 and 120 years');
                        }

                    const patientProfile = await PatientProfile.create({
                        user: user._id,
                        name: user.name,
                        email: user.email,
                        dateOfBirth: parsedDOB,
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

// Cancel subscription
exports.cancelSubscription = async (req, res) => {
    try {
        const userId = req.user._id;

        // Find patient profile
        const patientProfile = await PatientProfile.findOne({ user: userId });
        if (!patientProfile) {
            return res.status(404).json({ error: 'Patient profile not found' });
        }

        // Check if subscription status is either active or paused
        if (!['active', 'paused'].includes(patientProfile.subscription_status)) {
            return res.status(400).json({ error: 'Can only cancel active or paused subscriptions' });
        }

        // Find active subscription payment
        const activeSubscription = await Payment.findOne({
            patient: patientProfile._id,
            type: { $in: ['monthly_subscription', 'weekly_subscription'] },
            status: 'completed',
            stripeSubscriptionId: { $exists: true }
        }).sort({ createdAt: -1 });

        if (!activeSubscription) {
            console.log('Searching for subscription with details:', {
                patientId: patientProfile._id,
                subscriptionStatus: patientProfile.subscription_status
            });
            
            // Log all recent payments for this patient for debugging
            const recentPayments = await Payment.find({
                patient: patientProfile._id,
                type: { $in: ['monthly_subscription', 'weekly_subscription'] }
            }).sort({ createdAt: -1 });
            
            console.log('Recent payments found:', recentPayments.map(p => ({
                id: p._id,
                status: p.status,
                type: p.type,
                stripeSubId: p.stripeSubscriptionId
            })));

            return res.status(404).json({ error: 'No active or paused subscription found' });
        }

        console.log('Found active subscription:', {
            paymentId: activeSubscription._id,
            stripeSubId: activeSubscription.stripeSubscriptionId,
            status: activeSubscription.status
        });

        try {
            // Get subscription from Stripe
            let stripeSubscription;
            try {
                stripeSubscription = await stripe.subscriptions.retrieve(activeSubscription.stripeSubscriptionId);
                console.log('Retrieved Stripe subscription:', {
                    id: stripeSubscription.id,
                    status: stripeSubscription.status,
                    currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000)
                });
            } catch (stripeRetrieveError) {
                console.error('Error retrieving Stripe subscription:', {
                    error: stripeRetrieveError.message,
                    type: stripeRetrieveError.type,
                    code: stripeRetrieveError.code
                });
                
                // If subscription not found in Stripe, mark as cancelled locally
                if (stripeRetrieveError.code === 'resource_missing') {
                    await PatientProfile.findByIdAndUpdate(
                        patientProfile._id,
                        { subscription_status: 'cancelled' }
                    );
                    await Payment.findByIdAndUpdate(
                        activeSubscription._id,
                        { 
                            status: 'cancelled',
                            metadata: {
                                ...activeSubscription.metadata,
                                cancelledAt: new Date().toISOString(),
                                cancelReason: 'Subscription not found in Stripe'
                            }
                        }
                    );
                    return res.json({ 
                        message: 'Subscription marked as cancelled (not found in Stripe)',
                        previousStatus: activeSubscription.status
                    });
                }
                throw stripeRetrieveError;
            }

            // If subscription is already cancelled or past_due in Stripe, cancel immediately
            if (['canceled', 'past_due', 'unpaid'].includes(stripeSubscription.status)) {
                console.log('Subscription already cancelled or problematic in Stripe:', stripeSubscription.status);
                
                // Update patient profile status
                await PatientProfile.findByIdAndUpdate(
                    patientProfile._id,
                    { subscription_status: 'cancelled' }
                );

                // Update payment record
                await Payment.findByIdAndUpdate(
                    activeSubscription._id,
                    { 
                        status: 'cancelled',
                        metadata: {
                            ...activeSubscription.metadata,
                            cancelledAt: new Date().toISOString(),
                            previousStatus: activeSubscription.status,
                            stripeStatus: stripeSubscription.status
                        }
                    }
                );

                return res.json({ 
                    message: 'Subscription has been cancelled',
                    previousStatus: activeSubscription.status,
                    stripeStatus: stripeSubscription.status
                });
            }

            console.log('Attempting to schedule subscription cancellation');

            // For active subscriptions, schedule cancellation at period end
            let updatedSubscription;
            try {
                // Store cancellation info in our database instead of Stripe metadata
                await Payment.findByIdAndUpdate(
                    activeSubscription._id,
                    {
                        metadata: {
                            ...activeSubscription.metadata,
                            cancelRequestedBy: userId.toString(),
                            cancelRequestedAt: new Date().toISOString()
                        }
                    }
                );

                // Update Stripe subscription without metadata
                updatedSubscription = await stripe.subscriptions.update(
                    activeSubscription.stripeSubscriptionId,
                    {
                        cancel_at_period_end: true
                    }
                );
                console.log('Successfully scheduled subscription cancellation');
            } catch (updateError) {
                console.error('Failed to schedule cancellation:', {
                    error: updateError.message,
                    type: updateError.type,
                    code: updateError.code
                });
                throw updateError;
            }

            // Update patient profile status
            await PatientProfile.findByIdAndUpdate(
                patientProfile._id,
                { subscription_status: 'cancellation_pending' }
            );

            // Update payment record
            await Payment.findByIdAndUpdate(
                activeSubscription._id,
                { 
                    status: 'cancellation_pending',
                    metadata: {
                        ...activeSubscription.metadata,
                        cancelRequestedAt: new Date().toISOString(),
                        previousStatus: activeSubscription.status,
                        currentPeriodEnd: new Date(updatedSubscription.current_period_end * 1000).toISOString(),
                        stripeStatus: updatedSubscription.status
                    }
                }
            );

            console.log('Successfully updated local records for cancellation');

            res.json({ 
                message: 'Subscription will be cancelled at the end of the current billing period',
                previousStatus: activeSubscription.status,
                currentPeriodEnd: new Date(updatedSubscription.current_period_end * 1000).toISOString()
            });

        } catch (stripeError) {
            console.error('Stripe error while canceling subscription:', {
                error: stripeError.message,
                type: stripeError.type,
                code: stripeError.code,
                decline_code: stripeError.decline_code,
                raw: stripeError
            });
            
            // If Stripe update fails, try immediate cancellation
            try {
                console.log('Attempting immediate cancellation as fallback');
                
                // Cancel subscription without metadata
                const cancelledSubscription = await stripe.subscriptions.cancel(
                    activeSubscription.stripeSubscriptionId
                );
                
                console.log('Successfully cancelled subscription immediately');

                // Update patient profile status
                await PatientProfile.findByIdAndUpdate(
                    patientProfile._id,
                    { subscription_status: 'cancelled' }
                );

                // Store cancellation info in our database
                await Payment.findByIdAndUpdate(
                    activeSubscription._id,
                    { 
                        status: 'cancelled',
                        metadata: {
                            ...activeSubscription.metadata,
                            cancelledAt: new Date().toISOString(),
                            previousStatus: activeSubscription.status,
                            immediatelyCancelled: true,
                            stripeStatus: cancelledSubscription.status,
                            cancelError: stripeError.message,
                            cancelRequestedBy: userId.toString()
                        }
                    }
                );

                res.json({ 
                    message: 'Subscription has been cancelled immediately',
                    previousStatus: activeSubscription.status,
                    stripeStatus: cancelledSubscription.status
                });
            } catch (finalError) {
                console.error('Final error while canceling subscription:', {
                    error: finalError.message,
                    type: finalError.type,
                    code: finalError.code,
                    decline_code: finalError.decline_code,
                    raw: finalError
                });

                // If both attempts fail, try to determine if subscription exists
                try {
                    const subCheck = await stripe.subscriptions.retrieve(activeSubscription.stripeSubscriptionId);
                    throw new Error(`Subscription exists but could not be cancelled. Current status: ${subCheck.status}`);
                } catch (checkError) {
                    if (checkError.code === 'resource_missing') {
                        // If subscription doesn't exist in Stripe, mark as cancelled locally
                        await PatientProfile.findByIdAndUpdate(
                            patientProfile._id,
                            { subscription_status: 'cancelled' }
                        );
                        await Payment.findByIdAndUpdate(
                            activeSubscription._id,
                            { 
                                status: 'cancelled',
                                metadata: {
                                    ...activeSubscription.metadata,
                                    cancelledAt: new Date().toISOString(),
                                    cancelReason: 'Subscription not found in Stripe after cancellation attempts',
                                    cancelRequestedBy: userId.toString()
                                }
                            }
                        );
                        return res.json({ 
                            message: 'Subscription marked as cancelled (not found in Stripe)',
                            previousStatus: activeSubscription.status
                        });
                    }
                    throw checkError;
                }
            }
        }
    } catch (error) {
        console.error('Error in subscription cancellation:', {
            error: error.message,
            type: error.type,
            code: error.code,
            stack: error.stack
        });
        res.status(500).json({ 
            error: 'Failed to cancel subscription',
            details: error.message
        });
    }
};


