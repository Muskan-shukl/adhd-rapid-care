const Receipt = require('../models/Receipt');
const User = require('../models/user');
const PatientProfile = require('../models/PatientProfile');
const { generatePaymentConfirmationPDF, saveReceiptPDF } = require('../utils/pdfGenerator');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

// Configure email transporter (reused from userController pattern)
const createEmailTransporter = () => {
    console.log('📧 Email Configuration Check:');
    console.log('EMAIL_USER:', process.env.EMAIL_USER ? '✅ Set' : '❌ Not set');
    console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '✅ Set' : '❌ Not set');
    
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log('⚠️  No email credentials found. Creating test account with Ethereal...');
        
        return nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            auth: {
                user: 'ethereal.user@ethereal.email',
                pass: 'ethereal.pass'
            }
        });
    }
    
    return nodemailer.createTransport({
        host: 'smtp.zoho.com', // Zoho SMTP server
        port: 587, // Zoho SMTP port
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER || 'your-email@zoho.com',
            pass: process.env.EMAIL_PASS || 'your-zoho-app-password'
        }
    });
};

// Generate and save Type 1 receipt
exports.generateType1Receipt = async (req, res) => {
  try {
    const { 
      patientId, 
      paymentIntentId, 
      amount, 
      currency = 'AUD',
      description = 'Initial consultation payment',
      metadata = {} 
    } = req.body;

    // Validation
    if (!patientId || !paymentIntentId || !amount) {
      return res.status(400).json({ 
        error: 'Patient ID, payment intent ID, and amount are required' 
      });
    }

    // Get patient details
    const patient = await User.findById(patientId);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const patientProfile = await PatientProfile.findOne({ user: patientId });

    // Check if receipt already exists for this payment
    const existingReceipt = await Receipt.findOne({ paymentIntentId });
    if (existingReceipt) {
      return res.status(400).json({ 
        error: 'Receipt already exists for this payment',
        receiptId: existingReceipt._id
      });
    }

    // Generate receipt number
    const receiptCount = await Receipt.countDocuments();
    const receiptNumber = `ADHD-REC-${(receiptCount + 1).toString().padStart(6, '0')}`;

    // Create receipt record
    const receipt = await Receipt.create({
      patient: patientId,
      receiptNumber,
      type: 'type1',
      paymentIntentId,
      amount: parseFloat(amount),
      currency: currency.toUpperCase(),
      description,
      patientName: patient.name,
      patientEmail: patient.email,
      paymentDate: new Date(),
      metadata: {
        ...metadata,
        generatedBy: 'system',
        generatedAt: new Date().toISOString()
      }
    });

    // Generate PDF
    const receiptData = {
      receiptNumber: receipt.receiptNumber,
      patientName: patient.name,
      patientEmail: patient.email,
      amountPaid: receipt.amountPaid,
      currency: receipt.currency,
      paymentDate: receipt.paymentDate,
      serviceDescription: receipt.serviceDescription,
      paymentMethod: receipt.paymentMethod,
      transactionId: receipt.transactionId,
      disclaimer: 'Official receipt for Medicare and other claims will be issued after your consultation is completed.'
    };

    try {
      const pdfBuffer = await generatePaymentConfirmationPDF(receiptData);
      
      // Save PDF to filesystem
      const receiptsDir = 'uploads/receipts';
      if (!fs.existsSync(receiptsDir)) {
        fs.mkdirSync(receiptsDir, { recursive: true });
      }
      
      const pdfFilename = `receipt_${receipt.receiptNumber}.pdf`;
      const pdfPath = path.join(receiptsDir, pdfFilename);
      fs.writeFileSync(pdfPath, pdfBuffer);
      
      // Update receipt with PDF path
      receipt.pdfPath = pdfPath;
      receipt.pdfFilename = pdfFilename;
      await receipt.save();

      console.log('✅ Type 1 Receipt generated:', receipt.receiptNumber);

      res.status(201).json({
        message: 'Type 1 receipt generated successfully',
        receipt: {
          id: receipt._id,
          receiptNumber: receipt.receiptNumber,
          type: receipt.type,
          amount: receipt.amount,
          currency: receipt.currency,
          paymentDate: receipt.paymentDate,
          status: receipt.status,
          pdfFilename: receipt.pdfFilename
        }
      });

    } catch (pdfError) {
      console.error('❌ PDF generation error:', pdfError);
      
      // Still save the receipt record even if PDF generation fails
      await receipt.save();
      
      res.status(201).json({
        message: 'Receipt created but PDF generation failed',
        receipt: {
          id: receipt._id,
          receiptNumber: receipt.receiptNumber,
          type: receipt.type,
          amount: receipt.amount,
          currency: receipt.currency,
          paymentDate: receipt.paymentDate,
          status: receipt.status
        },
        warning: 'PDF could not be generated at this time'
      });
    }

  } catch (error) {
    console.error('❌ Generate Type 1 receipt error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: Object.values(error.errors).map(e => e.message)
      });
    }

    res.status(500).json({ 
      error: 'Failed to generate receipt',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get patient's receipts
exports.getPatientReceipts = async (req, res) => {
  try {
    const patientId = req.user.id;
    
    const receipts = await Receipt.find({ patient: patientId })
      .sort({ paymentDate: -1 });

    res.json({
      count: receipts.length,
      receipts: receipts.map(receipt => ({
        id: receipt._id,
        receiptNumber: receipt.receiptNumber,
        type: receipt.type,
        amount: receipt.amount,
        currency: receipt.currency,
        description: receipt.description,
        paymentDate: receipt.paymentDate,
        status: receipt.status,
        hasPdf: !!receipt.pdfPath
      }))
    });

  } catch (error) {
    console.error('❌ Get patient receipts error:', error);
    res.status(500).json({ 
      error: 'Failed to get receipts' 
    });
  }
};

// Download receipt PDF
exports.downloadReceiptPDF = async (req, res) => {
  try {
    const { receiptId } = req.params;
    const userId = req.user.id;

    const receipt = await Receipt.findById(receiptId);
    if (!receipt) {
      return res.status(404).json({ error: 'Receipt not found' });
    }

    // Check if user has access to this receipt
    if (receipt.patient.toString() !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!receipt.pdfPath || !fs.existsSync(receipt.pdfPath)) {
      return res.status(404).json({ error: 'Receipt PDF not found' });
    }

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${receipt.pdfFilename}"`);
    
    // Stream the PDF file
    const fileStream = fs.createReadStream(receipt.pdfPath);
    fileStream.pipe(res);

  } catch (error) {
    console.error('❌ Download receipt PDF error:', error);
    res.status(500).json({ 
      error: 'Failed to download receipt PDF' 
    });
  }
};

// Email receipt to patient
exports.emailReceiptToPatient = async (req, res) => {
  try {
    const { receiptId } = req.params;
    const { customMessage, downloadUrl } = req.body;

    const receipt = await Receipt.findById(receiptId)
      .populate('patient', 'name email');
    
    if (!receipt) {
      return res.status(404).json({ error: 'Receipt not found' });
    }

    // Generate PDF if it doesn't exist
    let pdfPath = receipt.pdfPath;
    if (!pdfPath || !fs.existsSync(pdfPath)) {
      console.log('📄 Generating PDF for receipt:', receipt.receiptNumber);
      
      const receiptData = {
        receiptNumber: receipt.receiptNumber,
        patientName: receipt.patientName || receipt.patient.name,
        patientEmail: receipt.emailAddress || receipt.patient.email,
        amountPaid: receipt.amountPaid,
        currency: receipt.currency,
        paymentDate: receipt.paymentDate,
        serviceDescription: receipt.serviceDescription,
        paymentMethod: receipt.paymentMethod,
        transactionId: receipt.transactionId
      };

      const filename = `receipt_${receipt.receiptNumber}.pdf`;
      pdfPath = await saveReceiptPDF(receiptData, filename);
      
      // Update receipt with PDF path and URL
      const crypto = require('crypto');
      const downloadToken = crypto.createHash('sha256')
        .update(receipt.receiptNumber + receipt.paymentDate.getTime() + 'ADHD_RAPID_CARE_SECRET')
        .digest('hex').substring(0, 16);
      
      receipt.pdfPath = pdfPath;
      receipt.pdfFilename = filename;
      receipt.pdfUrl = `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/receipts/download/${receipt.receiptNumber}/${downloadToken}`;
      await receipt.save();
    }

    const transporter = createEmailTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER || 'ADHD Rapid Care <noreply@adhdrapidcare.com>',
      to: receipt.emailAddress || receipt.patient.email,
      subject: `PAYMENT CONFIRMATION #${receipt.receiptNumber} - ADHD Rapid Care`,
      html: `
        <div style="font-family: 'Segoe UI', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fafafa; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 25px rgba(0,0,0,0.1);">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 24px 20px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 22px; letter-spacing: 1.5px; font-weight: 700; text-transform: uppercase;">PAYMENT CONFIRMATION</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 6px 0 0 0; font-size: 14px; font-weight: 500;">ADHD Rapid Care</p>
          </div>
          
          <!-- Main Content -->
          <div style="padding: 30px 25px; background-color: #ffffff;">
            <!-- Purpose Box -->
            <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border: 1px solid #2563eb; border-radius: 12px; padding: 16px 20px; margin: 20px 0; text-align: center; box-shadow: 0 2px 4px rgba(37, 99, 235, 0.1);">
              <h3 style="color: #1e40af; margin: 0 0 6px 0; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">PURPOSE</h3>
              <p style="color: #1e40af; margin: 0; font-size: 11px; font-weight: 500;">Proof of payment only. Not valid for Medicare claims.</p>
            </div>
            
            <!-- Greeting -->
            <p style="color: #374151; margin-bottom: 20px; font-size: 14px;">
              Dear ${receipt.patientName || receipt.patient.name},
            </p>
            
            <p style="color: #374151; margin-bottom: 20px; font-size: 14px;">
              Thank you for your payment. Your payment confirmation receipt is attached to this email.
            </p>
            
            <!-- Receipt Details -->
            <div style="background-color: #f9fafb; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e5e7eb;">
              <h3 style="color: #1f2937; margin: 0 0 16px 0; font-size: 15px; font-weight: 600; border-bottom: 2px solid #2563eb; padding-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">Payment Summary</h3>
              
              <table style="width: 100%; border-collapse: collapse;">
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 8px 0; font-weight: bold; color: #374151; width: 40%;">Receipt Number:</td>
                  <td style="padding: 8px 0; color: #1f2937;">${receipt.receiptNumber}</td>
                </tr>
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 8px 0; font-weight: bold; color: #374151;">Amount Paid:</td>
                  <td style="padding: 8px 0; color: #059669; font-weight: bold; font-size: 18px;">${receipt.currency} $${receipt.amountPaid.toFixed(2)}</td>
                </tr>
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 8px 0; font-weight: bold; color: #374151;">Payment Date:</td>
                  <td style="padding: 8px 0; color: #1f2937;">${new Date(receipt.paymentDate).toLocaleDateString('en-AU', { 
                    day: 'numeric', 
                    month: 'long', 
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</td>
                </tr>
                <tr style="border-bottom: 1px solid #f3f4f6;">
                  <td style="padding: 8px 0; font-weight: bold; color: #374151;">Service:</td>
                  <td style="padding: 8px 0; color: #1f2937;">${receipt.serviceDescription}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #374151;">Payment Method:</td>
                  <td style="padding: 8px 0; color: #1f2937;">${receipt.paymentMethod}</td>
                </tr>
              </table>
            </div>
            
            ${customMessage ? `
              <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #2563eb;">
                <p style="color: #1e40af; margin: 0; font-size: 16px;">${customMessage}</p>
              </div>
            ` : ''}
            
            <!-- Disclaimer -->
            <div style="background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); border: 1px solid #f87171; border-radius: 12px; padding: 16px 20px; margin: 25px 0; text-align: center; box-shadow: 0 2px 4px rgba(248, 113, 113, 0.1);">
              <h3 style="color: #dc2626; margin: 0 0 8px 0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">IMPORTANT DISCLAIMER</h3>
              <p style="color: #dc2626; margin: 0; font-size: 10px; font-weight: 500; line-height: 1.4;">
                Official Medicare receipt will be issued after consultation.
                <br><br>
                This document serves as proof of payment only and cannot be used for Medicare reimbursement claims.
              </p>
            </div>
            
           
            
            <p style="color: #374151; margin: 25px 0 0 0; font-size: 13px;">
              If you have any questions about your payment or need assistance, please don't hesitate to contact our support team.
            </p>
          </div>
          
          <!-- Footer -->
          <div style="background-color: #e5e7eb; padding: 20px; text-align: center;">
            <p style="color: #6b7280; font-size: 12px; margin: 0;">
              This email was sent automatically. Please do not reply to this email.
            </p>
            <p style="color: #6b7280; font-size: 12px; margin: 5px 0 0 0;">
              © ${new Date().getFullYear()} ADHD Rapid Care. All rights reserved.
            </p>
          </div>
        </div>
      `,
      attachments: [{
        filename: receipt.pdfFilename || `receipt_${receipt.receiptNumber}.pdf`,
        path: pdfPath,
        contentType: 'application/pdf'
      }]
    };

    await transporter.sendMail(mailOptions);
    
    // Update receipt status
    receipt.emailSent = true;
    receipt.emailSentAt = new Date();
    receipt.status = 'sent';
    await receipt.save();

    console.log('✅ Receipt emailed to patient:', receipt.emailAddress || receipt.patient.email);

    if (res && res.json) {
      res.json({
        message: 'Receipt emailed successfully',
        emailSentTo: receipt.emailAddress || receipt.patient.email
      });
    }

  } catch (error) {
    console.error('❌ Email receipt error:', error);
    if (res && res.status) {
      res.status(500).json({ 
        error: 'Failed to email receipt',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
};

// Auto-download receipt with secure token (for immediate post-payment access)
exports.autoDownloadReceipt = async (req, res) => {
  try {
    const { receiptNumber, token } = req.params;
    
    if (!receiptNumber || !token) {
      return res.status(400).json({ error: 'Receipt number and token required' });
    }

    // Find receipt by receipt number
    const receipt = await Receipt.findOne({ receiptNumber })
      .populate('patient', 'name email');
      
    if (!receipt) {
      return res.status(404).json({ error: 'Receipt not found' });
    }

    // Verify token (simple hash-based verification for security)
    const crypto = require('crypto');
    const expectedToken = crypto.createHash('sha256')
      .update(receiptNumber + receipt.paymentDate.getTime() + 'ADHD_RAPID_CARE_SECRET')
      .digest('hex').substring(0, 16);
      
    if (token !== expectedToken) {
      return res.status(403).json({ error: 'Invalid access token' });
    }

    // Generate PDF if it doesn't exist
    let pdfPath = receipt.pdfPath;
    if (!pdfPath || !fs.existsSync(pdfPath)) {
      console.log('📄 Generating PDF for auto-download:', receipt.receiptNumber);
      
      const receiptData = {
        receiptNumber: receipt.receiptNumber,
        patientName: receipt.patientName || receipt.patient.name,
        patientEmail: receipt.emailAddress || receipt.patient.email,
        amountPaid: receipt.amountPaid,
        currency: receipt.currency,
        paymentDate: receipt.paymentDate,
        serviceDescription: receipt.serviceDescription,
        paymentMethod: receipt.paymentMethod,
        transactionId: receipt.transactionId
      };

      const filename = `receipt_${receipt.receiptNumber}.pdf`;
      pdfPath = await saveReceiptPDF(receiptData, filename);
      
      // Update receipt with PDF path and URL
      const downloadToken = crypto.createHash('sha256')
        .update(receipt.receiptNumber + receipt.paymentDate.getTime() + 'ADHD_RAPID_CARE_SECRET')
        .digest('hex').substring(0, 16);
      
      receipt.pdfPath = pdfPath;
      receipt.pdfFilename = filename;
      receipt.pdfUrl = `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/receipts/download/${receipt.receiptNumber}/${downloadToken}`;
      await receipt.save();
    }

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Payment_Receipt_${receipt.receiptNumber}.pdf"`);
    
    // Stream the PDF file
    const fileStream = fs.createReadStream(pdfPath);
    fileStream.pipe(res);

  } catch (error) {
    console.error('❌ Auto-download receipt error:', error);
    res.status(500).json({ 
      error: 'Failed to download receipt' 
    });
  }
};

// Get all receipts (admin only)
exports.getAllReceipts = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Access denied. Admin access required.' 
      });
    }

    const { page = 1, limit = 20, type, status } = req.query;
    
    const query = {};
    if (type) query.type = type;
    if (status) query.status = status;

    const receipts = await Receipt.find(query)
      .populate('patient', 'name email')
      .sort({ paymentDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Receipt.countDocuments(query);

    res.json({
      receipts: receipts.map(receipt => ({
        id: receipt._id,
        receiptNumber: receipt.receiptNumber,
        type: receipt.type,
        patient: {
          id: receipt.patient._id,
          name: receipt.patient.name,
          email: receipt.patient.email
        },
        amount: receipt.amount,
        currency: receipt.currency,
        description: receipt.description,
        paymentDate: receipt.paymentDate,
        status: receipt.status,
        emailSent: receipt.emailSent,
        emailSentAt: receipt.emailSentAt,
        hasPdf: !!receipt.pdfPath
      })),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalReceipts: total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
      }
    });

  } catch (error) {
    console.error('❌ Get all receipts error:', error);
    res.status(500).json({ 
      error: 'Failed to get receipts' 
    });
  }
}; 

// Migration endpoint to update receipts with download URLs (admin only)
exports.migrateReceiptUrls = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Access denied. Admin access required.' 
      });
    }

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
      return res.json({
        message: 'All receipts already have download URLs',
        receiptsFound: 0,
        receiptsUpdated: 0
      });
    }
    
    let updatedCount = 0;
    const errors = [];
    
    for (const receipt of receiptsWithoutUrls) {
      try {
        // Generate secure download token
        const crypto = require('crypto');
        const downloadToken = crypto.createHash('sha256')
          .update(receipt.receiptNumber + receipt.paymentDate.getTime() + 'ADHD_RAPID_CARE_SECRET')
          .digest('hex').substring(0, 16);
        
        // Generate download URL
        const downloadUrl = `${process.env.BACKEND_URL || 'https://backend.adhdrapidcare.com'}/api/receipts/download/${receipt.receiptNumber}/${downloadToken}`;
        
        // Update the receipt with the download URL
        await Receipt.findByIdAndUpdate(receipt._id, {
          pdfUrl: downloadUrl
        });
        
        console.log(`✅ Updated receipt ${receipt.receiptNumber} with download URL`);
        updatedCount++;
        
      } catch (error) {
        console.error(`❌ Failed to update receipt ${receipt.receiptNumber}:`, error.message);
        errors.push({
          receiptNumber: receipt.receiptNumber,
          error: error.message
        });
      }
    }
    
    res.json({
      message: 'Receipt URL migration completed',
      receiptsFound: receiptsWithoutUrls.length,
      receiptsUpdated: updatedCount,
      errors: errors.length > 0 ? errors : undefined
    });
    
  } catch (error) {
    console.error('❌ Migration endpoint error:', error);
    res.status(500).json({ 
      error: 'Failed to run migration',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}; 