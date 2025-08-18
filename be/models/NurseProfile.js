const mongoose = require('mongoose');

const NurseProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    ahpraNumber: {
        type: String,
        required: [true, 'Please enter your AHPRA registration number']
    },
    otherQualifications: {
        type: String,
        required: false
    },
    address: {
        type: String,
        required: [true, 'Please enter your home address']
    },
    phone: {
        type: String,
        required: [true, 'Please enter your mobile phone number'],
        validate: {
            validator: function(v) {
                return /^[\d\s+()-]{8,}$/.test(v);
            },
            message: 'Please enter a valid mobile number with at least 8 digits'
        }
    },
    dateOfBirth: {
        type: Date,
        required: [true, 'Please enter your date of birth']
    },
    bankDetails: {
        bankName: {
            type: String,
            required: [true, 'Please enter your bank name']
        },
        bsbNumber: {
            type: String,
            required: [true, 'Please enter your BSB number'],
            validate: {
                validator: function(v) {
                    return /^\d{3}-\d{3}$/.test(v);
                },
                message: 'Please enter BSB number in format: XXX-XXX (e.g., 123-456)'
            }
        },
        accountNumber: {
            type: String,
            required: [true, 'Please enter your account number'],
            validate: {
                validator: function(v) {
                    return /^\d{6,10}$/.test(v);
                },
                message: 'Account number must be between 6 to 10 digits'
            }
        }
    },
    abn: {
        type: String,
        required: false,
        validate: {
            validator: function(v) {
                if (!v) return true; // Skip validation if empty
                return /^\d{11}$/.test(v);
            },
            message: 'ABN must be exactly 11 digits (optional)'
        }
    },
    companyName: {
        type: String,
        required: false
    }
}, { timestamps: true });

module.exports = mongoose.model('NurseProfile', NurseProfileSchema); 