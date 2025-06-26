const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const PatientProfile = require('../models/PatientProfile');
const User = require('../models/user');

// Updated price map to match frontend prices (in cents)
const priceMap = {
    pre_assessment: 9900,      // $99.00
    full_consultation: 19900,  // $199.00
    follow_up: 4900           // $49.00
};

// Price display map for frontend
const priceDisplayMap = {
    pre_assessment: 99,
    full_consultation: 199,
    follow_up: 49
};

exports.createCheckoutSession = async (req, res) => {
    try {
        const { patientId, type, successUrl, cancelUrl, bookingData } = req.body;

        console.log('🧪 Received payment request:', { type, patientId, hasBookingData: !!bookingData });
        console.log('✅ Allowed types:', Object.keys(priceMap));

        if (!priceMap[type]) {
            return res.status(400).json({ 
                error: 'Invalid consultation type',
                allowedTypes: Object.keys(priceMap)
            });
        }

        const amount = priceMap[type];
        const displayPrice = priceDisplayMap[type];

        // Validate patient if provided
        let patient = null;
        if (patientId) {
            try {
                // First check if user exists
                const user = await User.findById(patientId);
                if (!user) {
                    console.log('❌ User not found for ID:', patientId);
                    return res.status(404).json({ error: 'User not found' });
                }
                console.log('✅ User found:', { id: user._id, name: user.name, role: user.role });

                // Then check if patient profile exists
                patient = await PatientProfile.findOne({ user: patientId });
                if (!patient) {
                    console.log('⚠️ No patient profile found for user:', patientId);
                    console.log('🔍 Creating patient profile automatically...');
                    
                    // Auto-create patient profile
                    patient = await PatientProfile.create({
                        user: patientId,
                        name: user.name,
                        email: user.email,
                        dateOfBirth: null,
                        countryCode: null,
                        phone: null,
                        emergencyContact: {
                            name: null,
                            phone: null
                        },
                        medicalHistory: {},
                        intakeStatus: 'pending',
                        assignedPsychiatrist: null
                    });
                    console.log('✅ Patient profile created:', patient._id);
                } else {
                    console.log('✅ Patient profile found:', patient._id);
                }
            } catch (err) {
                console.error('❌ Patient validation error:', err.message);
                return res.status(400).json({ error: 'Invalid patient ID format' });
            }
        } else {
            console.log('⚠️ No patient ID provided - creating anonymous payment');
        }

        // Create Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            line_items: [
                {
                    price_data: {
                        currency: 'AUD',
                        product_data: {
                            name: type.replace(/_/g, ' ').toUpperCase(),
                            description: `ADHD Care - ${type.replace(/_/g, ' ')}`
                        },
                        unit_amount: amount
                    },
                    quantity: 1
                }
            ],
            success_url: successUrl || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/success?session_id={CHECKOUT_SESSION_ID}&type=${type}&amount=${displayPrice}`,
            cancel_url: cancelUrl || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/cancel`,
            customer_email: req.body.email || undefined,
            metadata: {
                patientId: patientId || '',
                type: type,
                amount: displayPrice.toString(),
                sessionId: '', // Will be updated after session creation
                bookingData: bookingData ? JSON.stringify(bookingData) : '' // Store booking data
            }
        });

        // Update session metadata with the actual session ID
        await stripe.checkout.sessions.update(session.id, {
            metadata: {
                patientId: patientId || '',
                type: type,
                amount: displayPrice.toString(),
                sessionId: session.id,
                bookingData: bookingData ? JSON.stringify(bookingData) : '' // Store booking data
            }
        });

        // Create payment record with session ID instead of payment intent
        const payment = await Payment.create({
            patient: patientId || null,
            amountCents: amount,
            currency: 'AUD',
            type,
            stripePaymentIntentId: session.id, // Use session ID for now
            status: 'pending',
            metadata: {
                sessionId: session.id,
                patientId: patientId || null,
                type: type,
                amount: displayPrice,
                bookingData: bookingData ? JSON.stringify(bookingData) : '' // Store booking data
            }
        });

        console.log('✅ Checkout session created:', { 
            sessionId: session.id, 
            paymentId: payment._id,
            patientId: patientId || 'anonymous',
            amount: displayPrice,
            paymentIntent: session.payment_intent || 'pending',
            hasBookingData: !!bookingData
        });

        res.json({ 
            url: session.url,
            sessionId: session.id,
            amount: displayPrice,
            patientId: patientId || null
        });
    } catch (err) {
        console.error('[Stripe Checkout Error]', err.message);
        res.status(500).json({ 
            error: 'Failed to create checkout session',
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
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        switch (event.type) {
            case 'checkout.session.completed':
                const session = event.data.object;
                console.log('✅ Webhook: Payment completed for session:', session.id);
                
                // Update payment record with actual payment intent ID and mark as completed
                await Payment.findOneAndUpdate(
                    { stripePaymentIntentId: session.id },
                    { 
                        stripePaymentIntentId: session.payment_intent, // Update with actual payment intent
                        status: 'completed',
                        completedAt: new Date(),
                        invoiceUrl: session.invoice_url,
                        metadata: {
                            ...session.metadata,
                            paymentIntentId: session.payment_intent,
                            completedAt: new Date().toISOString()
                        }
                    }
                );
                console.log('✅ Payment record updated:', session.payment_intent);

                // Note: Session booking is now handled on the frontend after payment success
                // This ensures the user is authenticated when booking the session
                break;
            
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
        }

        res.json({ received: true });
    } catch (err) {
        console.error('Webhook processing error:', err);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
};


