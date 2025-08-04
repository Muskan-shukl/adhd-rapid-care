const mongoose = require('mongoose');
const path = require('path');
const User = require('../models/user');
const PatientProfile = require('../models/PatientProfile')
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const fixNullProfileImages = async () => {
    try {
        console.log('Connecting to MongoDB...');
        const mongoUri = process.env.MONGO_URI;
        console.log('MongoDB URI:', mongoUri ? 'Found' : 'Not found');
        
        if (!mongoUri) {
            throw new Error('MONGO_URI environment variable is not set');
        }

        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        // Find all users with "null" profile image or null
        const users = await PatientProfile.find({
            $or: [
                { profileImage: "null" },
                { profileImage: null }
            ]
        });
        console.log(`Found ${users.length} users with "null" profile image`);

        // Update them with default profile image
        const defaultProfileImage = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
        
        for (const user of users) {
            const oldImage = user.profileImage;
            user.profileImage = defaultProfileImage;
            await user.save();
            console.log(`Updated user: ${user.email} (${oldImage} -> ${defaultProfileImage})`);
        }

        console.log('Profile image fix completed');
        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('Error fixing profile images:', error);
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
        process.exit(1);
    }
};

fixNullProfileImages(); 