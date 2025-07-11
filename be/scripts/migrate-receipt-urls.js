const mongoose = require('mongoose');
const Receipt = require('../models/Receipt');
const crypto = require('crypto');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/adhd-rapid-care');
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Migration function to update receipts with download URLs
const migrateReceiptUrls = async () => {
  try {
    console.log('🔄 Starting receipt URL migration...');
    
    // Find all receipts that don't have a pdfUrl
    const receiptsWithoutUrls = await Receipt.find({
      $or: [
        { pdfUrl: { $exists: false } },
        { pdfUrl: null },
        { pdfUrl: '' }
      ]
    });
    
    console.log(`📄 Found ${receiptsWithoutUrls.length} receipts without download URLs`);
    
    if (receiptsWithoutUrls.length === 0) {
      console.log('✅ All receipts already have download URLs');
      return;
    }
    
    let updatedCount = 0;
    
    for (const receipt of receiptsWithoutUrls) {
      try {
        // Generate secure download token
        const downloadToken = crypto.createHash('sha256')
          .update(receipt.receiptNumber + receipt.paymentDate.getTime() + 'ADHD_RAPID_CARE_SECRET')
          .digest('hex').substring(0, 16);
        
        // Generate download URL
        const downloadUrl = `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/receipts/download/${receipt.receiptNumber}/${downloadToken}`;
        
        // Update the receipt with the download URL
        await Receipt.findByIdAndUpdate(receipt._id, {
          pdfUrl: downloadUrl
        });
        
        console.log(`✅ Updated receipt ${receipt.receiptNumber} with download URL`);
        updatedCount++;
        
      } catch (error) {
        console.error(`❌ Failed to update receipt ${receipt.receiptNumber}:`, error.message);
      }
    }
    
    console.log(`✅ Migration completed. Updated ${updatedCount} out of ${receiptsWithoutUrls.length} receipts.`);
    
  } catch (error) {
    console.error('❌ Migration error:', error);
  }
};

// Run the migration
const runMigration = async () => {
  await connectDB();
  await migrateReceiptUrls();
  await mongoose.connection.close();
  console.log('🔚 Migration finished and database connection closed');
  process.exit(0);
};

// Handle script execution
if (require.main === module) {
  runMigration().catch((error) => {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  });
}

module.exports = { migrateReceiptUrls }; 