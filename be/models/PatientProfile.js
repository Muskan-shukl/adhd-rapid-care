const mongoose = require('mongoose');

const PatientProfileSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { 
        type: String, 
        required: [true, 'Name is required'],
        minlength: [2, 'Name must be at least 2 characters long']
    },
    email: { 
        type: String, 
        required: [true, 'Email is required'],
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address']
    },
    dateOfBirth: { 
        type: Date,
        validate: {
            validator: function(value) {
                if (!value) return true; // Allow null/undefined initially
                const today = new Date();
                const age = today.getFullYear() - value.getFullYear();
                return age >= 18;
            },
            message: 'Patient must be at least 18 years old'
        }
    },
    countryCode: { 
        type: String,
        default: '+61' // Default to Australia
    },
    phone: { 
        type: String,
        validate: {
            validator: function(v) {
                if (!v) return true; // Allow null/undefined initially
                return /^[\d\s+()-]{8,}$/.test(v);
            },
            message: props => `${props.value} is not a valid phone number! Must be at least 8 digits.`
        }
    },
    profileImage: {
        type: String,
        default: null
    },
    address: {
        street: { 
            type: String,
            validate: {
                validator: function(v) {
                    if (!v) return true; // Allow null/undefined initially
                    return v.length >= 5;
                },
                message: 'Street address must be at least 5 characters long'
            }
        },
        city: { 
            type: String
        },
        state: { 
            type: String,
            validate: {
                validator: function(v) {
                    if (!v) return true; // Allow null/undefined initially
                    return ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'].includes(v);
                },
                message: '{VALUE} is not a valid Australian state'
            }
        },
        postcode: { 
            type: String,
            validate: {
                validator: function(v) {
                    if (!v) return true; // Allow null/undefined initially
                    return /^\d{4}$/.test(v);
                },
                message: props => `${props.value} is not a valid Australian postcode`
            }
        }
    },
    emergencyContact: {
        name: { 
            type: String,
            validate: {
                validator: function(v) {
                    if (!v) return true; // Allow null/undefined initially
                    return v.length >= 2;
                },
                message: 'Emergency contact name must be at least 2 characters long'
            }
        },
        phone: { 
            type: String,
            validate: {
                validator: function(v) {
                    if (!v) return true; // Allow null/undefined initially
                    return /^[\d\s+()-]{8,}$/.test(v);
                },
                message: props => `${props.value} is not a valid phone number! Must be at least 8 digits.`
            }
        },
        relationship: {
            type: String,
            validate: {
                validator: function(v) {
                    if (!v) return true; // Allow null/undefined initially
                    return ['Parent', 'Spouse', 'Sibling', 'Child', 'Friend', 'Other'].includes(v);
                },
                message: '{VALUE} is not a valid relationship type'
            }
        }
    },
    medicalHistory: mongoose.Schema.Types.Mixed,
    intakeStatus: {
        type: String,
        enum: ['pending', 'in_progress', 'completed', 'requires_review'],
        default: 'pending'
    },
    assignedPsychiatrist: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    
    // Care plan and subscription management
    care_plan_onboarding_completed: { type: Boolean, default: false },
    diagnosis_status: {
        type: String,
        enum: ['Under Review', 'Confirmed', 'Not Confirmed'],
        default: 'Under Review'
    },
    subscription_status: {
        type: String,
        enum: ['pending', 'active', 'paused', 'cancelled', 'cancellation_pending'],
        default: 'pending'
    },
    
    // Session preferences
    preferred_session_type: {
        type: String,
        enum: ['video', 'phone'],
        default: 'video',
    },
    preferred_appointment_times: [String],
    
    // Care team assignment
    assigned_nurse_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Profile completion tracking
    profile_completion: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    lastQuestionSetSent: { type: Number, enum: [0, 1, 2, 3, 4], default: 0 }

}, { timestamps: true });

// Add a pre-save hook to calculate profile completion percentage
PatientProfileSchema.pre('save', function(next) {
    let completedFields = 0;
    const totalFields = 8; // Total number of main profile fields

    if (this.dateOfBirth) completedFields++;
    if (this.phone) completedFields++;
    if (this.address?.street) completedFields++;
    if (this.address?.city) completedFields++;
    if (this.address?.state) completedFields++;
    if (this.address?.postcode) completedFields++;
    if (this.emergencyContact?.name && this.emergencyContact?.phone) completedFields++;
    if (this.emergencyContact?.relationship) completedFields++;

    this.profile_completion = Math.round((completedFields / totalFields) * 100);
    next();
});

// Instance method to update care plan onboarding status
PatientProfileSchema.methods.updateCarePlanOnboardingStatus = async function() {
    try {
        const DiagnosisHistory = require('./DiagnosisHistory');
        const Payment = require('./Payment');
        
        // Check if diagnosis history exists for this profile
        const diagnosisCompleted = await DiagnosisHistory.findOne({ 
            patient_id: this._id,  // Use the profile ID instead of user ID
            completed_at: { $exists: true, $ne: null }
        });
        
        // Check if payment is completed for this user - check both profile ID and user ID
        const paymentCompleted = await Payment.findOne({
            $or: [
                { patient: this._id },  // Check by profile ID
                { 'metadata.patientId': this._id.toString() }  // Check by patient ID in metadata
            ],
            status: 'completed'
        });
        
        // Update care plan onboarding status
        const shouldBeCompleted = !!(diagnosisCompleted && paymentCompleted);
        
        console.log(`🔍 Care Plan Status Check for patient profile ${this._id}:`);
        console.log(`  - Diagnosis completed: ${!!diagnosisCompleted}`);
        console.log(`  - Payment completed: ${!!paymentCompleted}`);
        console.log(`  - Should be completed: ${shouldBeCompleted}`);
        console.log(`  - Current status: ${this.care_plan_onboarding_completed}`);
        
        if (this.care_plan_onboarding_completed !== shouldBeCompleted) {
            this.care_plan_onboarding_completed = shouldBeCompleted;
            console.log(`📋 Updated care plan onboarding for patient profile ${this._id}: ${shouldBeCompleted}`);
        }
        
        // Update session preferences from diagnosis history
        if (diagnosisCompleted && diagnosisCompleted.session_preference) {
            if (this.preferred_session_type !== diagnosisCompleted.session_preference) {
                this.preferred_session_type = diagnosisCompleted.session_preference;
                console.log(`🎥 Updated preferred session type for patient profile ${this._id}: ${diagnosisCompleted.session_preference}`);
            }
        }
        
        // Update preferred appointment times from diagnosis history
        if (diagnosisCompleted && diagnosisCompleted.preferred_appointment_times && 
            diagnosisCompleted.preferred_appointment_times.length > 0) {
            this.preferred_appointment_times = diagnosisCompleted.preferred_appointment_times;
            console.log(`⏰ Updated preferred appointment times for patient profile ${this._id}`);
        }
        
        await this.save();
        console.log('✅ Patient profile saved successfully');
        return this;
    } catch (error) {
        console.error('Error updating care plan onboarding status:', error);
        throw error; // Throw the error to be handled by the caller
    }
};

// Instance method to assign nurse
PatientProfileSchema.methods.assignNurse = async function(nurseId) {
    try {
        const User = require('./user');
        
        // Verify the nurse exists and has nurse role
        const nurse = await User.findOne({ _id: nurseId, role: 'nurse' });
        if (!nurse) {
            throw new Error('Invalid nurse ID or user is not a nurse');
        }
        
        this.assigned_nurse_id = nurseId;
        console.log(`👩‍⚕️ Assigned nurse ${nurseId} to patient ${this._id}`);
        
        return this.save();
    } catch (error) {
        console.error('Error assigning nurse:', error);
        throw error;
    }
};

// Static method to update all patients' care plan status
PatientProfileSchema.statics.updateAllCarePlanStatuses = async function() {
    try {
        const patients = await this.find({});
        const updatePromises = patients.map(patient => patient.updateCarePlanOnboardingStatus());
        await Promise.all(updatePromises);
        console.log(`✅ Updated care plan statuses for ${patients.length} patients`);
    } catch (error) {
        console.error('Error updating all care plan statuses:', error);
    }
};

module.exports = mongoose.model('PatientProfile', PatientProfileSchema);
