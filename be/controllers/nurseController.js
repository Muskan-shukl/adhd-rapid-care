const NurseProfile = require('../models/NurseProfile');

// Get nurse profile
exports.getNurseProfile = async (req, res) => {
    try {
        const nurseProfile = await NurseProfile.findOne({ user: req.user.id })
            .populate('user', 'name email profileImage');

        if (!nurseProfile) {
            // Create empty profile if it doesn't exist
            const newProfile = await NurseProfile.create({
                user: req.user.id,
                ahpraNumber: '',
                otherQualifications: '',
                address: '',
                phone: '',
                dateOfBirth: null,
                bankDetails: {
                    bankName: '',
                    bsbNumber: '',
                    accountNumber: ''
                },
                abn: '',
                companyName: '',
                description: ''
            });
            return res.json({
                success: true,
                nurseProfile: newProfile
            });
        }

        res.json({
            success: true,
            nurseProfile
        });
    } catch (error) {
        console.error('Error fetching nurse profile:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update nurse profile
exports.updateNurseProfile = async (req, res) => {
    try {
        const {
            ahpraNumber,
            otherQualifications,
            address,
            phone,
            dateOfBirth,
            bankDetails,
            abn,
            companyName
        } = req.body;

        // Find and update or create new profile
        let nurseProfile = await NurseProfile.findOne({ user: req.user.id });

        if (nurseProfile) {
            // Update existing profile
            nurseProfile.ahpraNumber = ahpraNumber;
            nurseProfile.otherQualifications = otherQualifications;
            nurseProfile.address = address;
            nurseProfile.phone = phone;
            nurseProfile.dateOfBirth = dateOfBirth;
            nurseProfile.bankDetails = bankDetails;
            nurseProfile.abn = abn;
            nurseProfile.companyName = companyName;

            await nurseProfile.save();
        } else {
            // Create new profile
            nurseProfile = await NurseProfile.create({
                user: req.user.id,
                ahpraNumber,
                otherQualifications,
                address,
                phone,
                dateOfBirth,
                bankDetails,
                abn,
                companyName
            });
        }

        // Populate user details
        await nurseProfile.populate('user', 'name email profileImage');

        res.json({
            success: true,
            message: 'Nurse profile updated successfully',
            nurseProfile
        });
    } catch (error) {
        console.error('Error updating nurse profile:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Validation error',
                errors: Object.keys(error.errors).reduce((acc, key) => {
                    acc[key] = error.errors[key].message;
                    return acc;
                }, {})
            });
        }
        res.status(500).json({ message: 'Server error' });
    }
}; 