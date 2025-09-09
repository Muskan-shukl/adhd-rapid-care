const OfficialReceipt = require('../models/OfficialReceipt');
const User = require('../models/user');
const Session = require('../models/Session');
const PatientProfile = require('../models/PatientProfile');
const Referral = require('../models/Referral');
const { generatePaymentConfirmationPDF } = require('../utils/pdfGenerator');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Configure email transporter
const createEmailTransporter = () => {
    console.log('📧 Email Configuration Check:');
    console.log('EMAIL_USER:', process.env.EMAIL_USER ? '✅ Set' : '❌ Not set');
    console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '✅ Set' : '❌ Not set');
    console.log('NODE_ENV:', process.env.NODE_ENV || 'development');
    
    // In production, require proper email credentials
    if (process.env.NODE_ENV === 'production' && (!process.env.EMAIL_USER || !process.env.EMAIL_PASS)) {
        console.error('❌ Production environment requires EMAIL_USER and EMAIL_PASS to be set');
        throw new Error('Email credentials not configured for production environment');
    }
    
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log('⚠️  No email credentials found. Using Ethereal for testing...');
        console.log('⚠️  NOTE: Emails will NOT be delivered - this is for testing only');
        
        return nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            auth: {
                user: 'ethereal.user@ethereal.email',
                pass: 'ethereal.pass'
            }
        });
    }
    
    console.log('📧 Configuring Gmail SMTP transporter...');
    return nodemailer.createTransport({
        host: 'smtp.zoho.com', // Zoho SMTP server
        port: 587, // Zoho SMTP port
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        },
        // Add additional configuration for better reliability
        tls: {
            rejectUnauthorized: false
        },
        debug: process.env.NODE_ENV === 'development',
        logger: process.env.NODE_ENV === 'development'
    });
};

// Generate official service receipt after consultation completion
exports.generateOfficialServiceReceipt = async (req, res) => {
  try {
    const { 
      sessionId,
      patientId, 
      doctorId,
      consultationDuration,
      serviceDate,
      clinicalNotes
    } = req.body;

    console.log('Generating Official Service Receipt for session:', sessionId);

    // Validation
    if (!sessionId || !patientId || !doctorId || !consultationDuration || !serviceDate) {
      return res.status(400).json({ 
        error: 'Session ID, patient ID, doctor ID, consultation duration, and service date are required' 
      });
    }

    if (consultationDuration < 20) {
      return res.status(400).json({ 
        error: 'Consultation duration must be at least 20 minutes for Medicare receipt' 
      });
    }

    // Check if official receipt already exists for this session
    const existingReceipt = await OfficialReceipt.findBySession(sessionId);
    if (existingReceipt) {
      return res.status(400).json({ 
        error: 'Official service receipt already exists for this session',
        receiptId: existingReceipt._id
      });
    }

    // Get patient, doctor, and session details
    const patient = await User.findById(patientId);
    const doctor = await User.findById(doctorId);
    const sessionData = await Session.findById(sessionId).populate('referral');
    
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Get GP referral information
    let referralInfo = {
      gpName: 'GP Name Not Available',
      gpProviderNumber: 'Provider Number Not Available',
      referralDate: new Date()
    };
    
    if (sessionData && sessionData.referral) {
      referralInfo = {
        gpName: sessionData.referral.gpName || 'GP Name Not Available',
        gpProviderNumber: sessionData.referral.gpProviderNumber || 'Provider Number Not Available',
        referralDate: sessionData.referral.createdAt || new Date()
      };
    }

    // Calculate Medicare item numbers and rebates based on consultation duration
    let itemNumber, rebateAmount, itemDescription;
    
    if (consultationDuration >= 20 && consultationDuration <= 34) {
      itemNumber = '80010';
      rebateAmount = 192.00;
      itemDescription = 'Telehealth consultation by psychiatrist (20+ minutes)';
    } else if (consultationDuration >= 35 && consultationDuration <= 44) {
      itemNumber = '80015';
      rebateAmount = 288.00;
      itemDescription = 'Telehealth consultation by psychiatrist (35+ minutes)';
    } else if (consultationDuration >= 45) {
      itemNumber = '80000';
      rebateAmount = 384.00;
      itemDescription = 'Telehealth consultation by psychiatrist (45+ minutes)';
    }

    // Generate receipt number
    const receiptNumber = await OfficialReceipt.generateReceiptNumber();

    // Get assessment date (assuming it was done recently)
    const patientProfile = await PatientProfile.findOne({ user: patientId });
    const assessmentDate = patientProfile?.createdAt || new Date();

    // Define services
    const consultationFee = 1050.00;
    const assessmentFee = 349.00;
    
    const services = [
      {
        name: 'Online ADHD Assessment (AI-assisted)',
        date: assessmentDate,
        fee: assessmentFee,
        medicareClaimable: false,
        insuranceClaimable: false
      },
      {
        name: itemDescription,
        date: new Date(serviceDate),
        fee: consultationFee,
        itemNumber: itemNumber,
        rebateAmount: rebateAmount,
        medicareClaimable: true,
        insuranceClaimable: true
      }
    ];

    // Calculate required financial totals
    const totalServiceFees = assessmentFee + consultationFee; // 349.00 + 1050.00 = 1399.00
    const totalMedicareRebates = rebateAmount; // Only consultation is Medicare claimable
    const patientOutOfPocket = totalServiceFees - totalMedicareRebates;

    // Create official receipt
    const officialReceipt = new OfficialReceipt({
      patient: patientId,
      session: sessionId,
      receiptNumber: receiptNumber,
      serviceDate: new Date(serviceDate),
      consultationDuration: consultationDuration,
      doctorId: doctorId,
      doctorName: doctor.name,
      patientName: patient.name,
      patientEmail: patient.email,
      referralInfo: referralInfo,
      medicareItem: {
        itemNumber: itemNumber,
        itemDescription: itemDescription,
        rebateAmount: rebateAmount
      },
      services: services,
      clinicalNotes: clinicalNotes || '',
      assessmentDate: assessmentDate,
      // Required financial calculations
      totalServiceFees: totalServiceFees,
      totalMedicareRebates: totalMedicareRebates,
      patientOutOfPocket: patientOutOfPocket
    });

    // Calculate totals automatically via pre-save middleware
    await officialReceipt.save();

    // Generate PDF
    const receiptData = {
      // Header information
      receiptNumber: officialReceipt.receiptNumber,
      receiptType: 'OFFICIAL SERVICE RECEIPT',
      issueDate: officialReceipt.issueDate,
      complianceNote: officialReceipt.complianceNote,
      
      // Doctor/Practice details
      doctorName: officialReceipt.doctorName,
      doctorEmail: doctor.email, // Add doctor's email
      medicareProviderNumber: officialReceipt.medicareProviderNumber,
      practiceName: officialReceipt.practiceName,
      practiceAddress: officialReceipt.practiceAddress,
      abn: officialReceipt.abn,
      practicePhone: officialReceipt.practicePhone,
      practiceEmail: officialReceipt.practiceEmail,
      
      // Patient details
      patientName: officialReceipt.patientName,
      patientEmail: officialReceipt.patientEmail,
      serviceDate: officialReceipt.serviceDate,
      
      // GP Referral information
      referralInfo: officialReceipt.referralInfo,
      
      // Services
      services: officialReceipt.services,
      
      // Totals
      totalAmount: officialReceipt.totalServiceFees,
      currency: officialReceipt.currency,
      
      // Additional metadata
      consultationDuration: officialReceipt.consultationDuration,
      itemNumber: officialReceipt.medicareItem.itemNumber,
      rebateAmount: officialReceipt.medicareItem.rebateAmount,
      clinicalNotes: officialReceipt.clinicalNotes,
      isOfficialServiceReceipt: true // Flag for PDF generator
    };

    try {
      const pdfBuffer = await generatePaymentConfirmationPDF(receiptData);
      
      // Save PDF to filesystem with improved error handling
      const receiptsDir = 'uploads/receipts';
      
      try {
        // Ensure directory exists with proper permissions
        if (!fs.existsSync(receiptsDir)) {
          fs.mkdirSync(receiptsDir, { recursive: true, mode: 0o755 });
        }
        
        // Check if directory is writable
        fs.accessSync(receiptsDir, fs.constants.W_OK);
      } catch (dirError) {
        console.error('❌ Directory access error:', dirError);
        throw new Error(`Cannot access uploads directory: ${dirError.message}`);
             }
       
       const pdfFilename = officialReceipt.generateFilename();
       let pdfPath = path.join(receiptsDir, pdfFilename);
      
      try {
        // Use async file writing with proper error handling
        await fs.promises.writeFile(pdfPath, pdfBuffer, { mode: 0o644 });
        console.log('💾 Saving PDF to:', pdfPath);
        console.log('✅ PDF saved successfully:', pdfFilename);
      } catch (writeError) {
        console.error('❌ File write error:', writeError);
        
        // Try alternative filename if write fails
        const alternativeFilename = `OfficialReceipt_${officialReceipt.receiptNumber}_${Date.now()}.pdf`;
        const alternativePath = path.join(receiptsDir, alternativeFilename);
        
                 try {
           await fs.promises.writeFile(alternativePath, pdfBuffer, { mode: 0o644 });
           console.log('✅ PDF saved with alternative filename:', alternativeFilename);
           // Update filename references
           pdfPath = alternativePath;
        } catch (altWriteError) {
          console.error('❌ Alternative file write also failed:', altWriteError);
          throw new Error(`Cannot write PDF file: ${writeError.message}`);
        }
      }
      
      // Generate secure download token
      const downloadToken = crypto.createHash('sha256')
        .update(officialReceipt.receiptNumber + officialReceipt.serviceDate.getTime() + 'ADHD_RAPID_CARE_SECRET')
        .digest('hex').substring(0, 16);
      
      // Update receipt with PDF details
      officialReceipt.pdfPath = pdfPath;
      officialReceipt.pdfFilename = path.basename(pdfPath);
      officialReceipt.pdfUrl = `${process.env.BACKEND_URL}/api/official-receipts/download/${officialReceipt.receiptNumber}/${downloadToken}`;
      officialReceipt.status = 'generated';
      await officialReceipt.save();

      console.log('✅ Official Service Receipt generated:', officialReceipt.receiptNumber);

      // Email receipt to patient
      try {
        await exports.emailOfficialReceipt(officialReceipt);
        console.log('📧 Official Service Receipt emailed successfully');
      } catch (emailError) {
        console.error('❌ Failed to send official receipt email:', emailError);
      }

      if (res && res.json) {
        res.status(201).json({
          message: 'Official Service Receipt generated successfully',
          receipt: {
            id: officialReceipt._id,
            receiptNumber: officialReceipt.receiptNumber,
            totalAmount: officialReceipt.totalServiceFees,
            currency: officialReceipt.currency,
            serviceDate: officialReceipt.serviceDate,
            itemNumber: officialReceipt.medicareItem.itemNumber,
            rebateAmount: officialReceipt.medicareItem.rebateAmount,
            consultationDuration: officialReceipt.consultationDuration,
            services: officialReceipt.services,
            status: officialReceipt.status,
            pdfFilename: officialReceipt.pdfFilename,
            downloadUrl: officialReceipt.pdfUrl
          }
        });
      }

    } catch (pdfError) {
      console.error('❌ PDF generation error for official receipt:', pdfError);
      
      // Still save the receipt record even if PDF generation fails
      officialReceipt.status = 'draft';
      await officialReceipt.save();
      
      if (res && res.status) {
        res.status(201).json({
          message: 'Official receipt created but PDF generation failed',
          receipt: {
            id: officialReceipt._id,
            receiptNumber: officialReceipt.receiptNumber,
            totalAmount: officialReceipt.totalServiceFees,
            currency: officialReceipt.currency,
            serviceDate: officialReceipt.serviceDate,
            status: officialReceipt.status
          },
          warning: 'PDF could not be generated at this time'
        });
      }
    }

  } catch (error) {
    console.error('❌ Generate official service receipt error:', error);
    if (res && res.status) {
      res.status(500).json({ 
        error: 'Failed to generate official service receipt',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
};

// Get patient's official service receipts
exports.getPatientOfficialReceipts = async (req, res) => {
  try {
    const patientId = req.user.id;
    
    const officialReceipts = await OfficialReceipt.findByPatient(patientId);

    res.json({
      success: true,
      count: officialReceipts.length,
      receipts: officialReceipts.map(receipt => ({
        id: receipt._id,
        receiptNumber: receipt.receiptNumber,
        amount: receipt.totalServiceFees,
        currency: receipt.currency,
        description: 'Official Service Receipt - ADHD Assessment & Telehealth Consultation',
        serviceDate: receipt.serviceDate,
        issueDate: receipt.issueDate,
        status: receipt.status,
        hasPdf: !!receipt.pdfPath,
        pdfFilename: receipt.pdfFilename,
        downloadUrl: receipt.pdfUrl,
        services: receipt.services,
        itemNumber: receipt.medicareItem.itemNumber,
        rebateAmount: receipt.medicareItem.rebateAmount,
        canDownload: !!receipt.pdfPath && receipt.status !== 'draft'
      }))
    });

  } catch (error) {
    console.error('❌ Get patient official receipts error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to get official receipts' 
    });
  }
};

// Download official receipt PDF
exports.downloadOfficialReceiptPDF = async (req, res) => {
  try {
    const { receiptId } = req.params;
    const userId = req.user.id;

    const receipt = await OfficialReceipt.findById(receiptId);
    if (!receipt) {
      return res.status(404).json({ error: 'Official receipt not found' });
    }

    // Check if user has access to this receipt
    if (receipt.patient.toString() !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!receipt.pdfPath || !fs.existsSync(receipt.pdfPath)) {
      return res.status(404).json({ error: 'Official receipt PDF not found' });
    }

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${receipt.pdfFilename}"`);
    
    // Stream the PDF file
    const fileStream = fs.createReadStream(receipt.pdfPath);
    fileStream.pipe(res);

  } catch (error) {
    console.error('❌ Download official receipt PDF error:', error);
    res.status(500).json({ 
      error: 'Failed to download official receipt PDF' 
    });
  }
};

// Email official receipt to patient
exports.emailOfficialReceipt = async (receipt) => {
  try {
    console.log('📧 Starting email process for receipt:', receipt.receiptNumber);
    console.log('📧 Patient email:', receipt.patientEmail);
    
    // Validate email address
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!receipt.patientEmail || !emailRegex.test(receipt.patientEmail)) {
      throw new Error(`Invalid email address: ${receipt.patientEmail}`);
    }
    
    // Validate PDF file exists
    if (!receipt.pdfPath || !fs.existsSync(receipt.pdfPath)) {
      throw new Error(`PDF file not found: ${receipt.pdfPath}`);
    }
    
    console.log('📧 Creating email transporter...');
    const transporter = createEmailTransporter();
    
    // Test transporter connection
    console.log('📧 Verifying email connection...');
    try {
      await transporter.verify();
      console.log('✅ Email transporter verified successfully');
    } catch (verifyError) {
      console.error('❌ Email transporter verification failed:', verifyError);
      throw new Error(`Email service unavailable: ${verifyError.message}`);
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@adhdrapidcare.com',
      to: receipt.patientEmail,
      subject: 'Official Receipt for Insurance Claims - ADHD Rapid Care',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #ffffff;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
              Official Service Receipt
            </h1>
            <p style="color: #e2e8f0; margin: 10px 0 0 0; font-size: 16px;">
              For Medicare and Insurance Claims
            </p>
          </div>
          
          <!-- Content -->
          <div style="padding: 30px 20px;">
            <p style="color: #374151; font-size: 16px; margin: 0 0 20px 0;">
              Dear ${receipt.patientName}
            </p>
            
            <p style="color: #374151; margin: 0 0 20px 0; line-height: 1.6;">
              Your official service receipt for Medicare and insurance claims is now available for download.
            </p>
            
            <!-- Receipt Details -->
            <div style="background-color: #f8fafc; border-radius: 12px; padding: 20px; margin: 25px 0; border-left: 4px solid #10b981;">
              <h3 style="color: #059669; margin: 0 0 15px 0; font-size: 18px;">Receipt Details</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Receipt Number:</td>
                  <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${receipt.receiptNumber}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Service Date:</td>
                  <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${receipt.serviceDate.toLocaleDateString()}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Total Amount:</td>
                  <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">$${receipt.totalServiceFees.toFixed(2)} AUD</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Medicare Rebate:</td>
                  <td style="padding: 8px 0; color: #10b981; font-weight: 600;">$${receipt.totalMedicareRebates.toFixed(2)} AUD</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Medicare Item:</td>
                  <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${receipt.medicareItem.itemNumber}</td>
                </tr>
              </table>
            </div>
            
            <!-- Important Information -->
            <div style="background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); border: 1px solid #60a5fa; border-radius: 12px; padding: 16px 20px; margin: 25px 0; text-align: center;">
              <h3 style="color: #1d4ed8; margin: 0 0 8px 0; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">IMPORTANT</h3>
              <p style="color: #1e40af; margin: 0; font-size: 12px; font-weight: 500; line-height: 1.4;">
                This receipt is valid for Medicare and private insurance claims.
                <br>
                You can claim the Medicare rebate directly through Medicare Online or at Medicare service centers.
              </p>
            </div>
           
            <p style="color: #374151; margin: 25px 0 0 0; font-size: 13px;">
              If you have any questions about your receipt or need assistance with insurance claims, please don't hesitate to contact our support team.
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
        filename: receipt.pdfFilename,
        path: receipt.pdfPath,
        contentType: 'application/pdf'
      }]
    };

    console.log('📧 Sending email to:', receipt.patientEmail);
    console.log('📧 Attachment:', receipt.pdfFilename);
    
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email sent successfully!');
    console.log('📧 Message ID:', info.messageId);
    console.log('📧 Response:', info.response);
    
    // If using Ethereal, provide preview URL
    if (process.env.NODE_ENV !== 'production' && (!process.env.EMAIL_USER || !process.env.EMAIL_PASS)) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        console.log('👀 Preview URL (Ethereal):', previewUrl);
      }
    }
    
    // Update receipt status
    await receipt.markAsSent();

    console.log('✅ Official receipt emailed to patient:', receipt.patientEmail);

  } catch (error) {
    console.error('❌ Email official receipt error:', error);
    console.error('❌ Error details:', {
      message: error.message,
      stack: error.stack,
      receiptNumber: receipt?.receiptNumber,
      patientEmail: receipt?.patientEmail,
      pdfPath: receipt?.pdfPath
    });
    throw error;
  }
};

// Get all official receipts (admin)
exports.getAllOfficialReceipts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const receipts = await OfficialReceipt.find()
      .populate('patient', 'name email')
      .populate('doctorId', 'name')
      .populate('session', 'sessionId status')
      .sort({ serviceDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await OfficialReceipt.countDocuments();

    res.json({
      success: true,
      receipts: receipts,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });

  } catch (error) {
    console.error('❌ Get all official receipts error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to get official receipts' 
    });
  }
}; 