const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

const generatePaymentConfirmationPDF = async (receiptData) => {
  return new Promise((resolve, reject) => {
    try {
      console.log('📄 Generating PDF with PDFKit for:', receiptData.receiptNumber);

      // Create a new PDF document
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 50,
          bottom: 50,
          left: 50,
          right: 50
        }
      });

      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(chunks);
        console.log('✅ PDF generated successfully with PDFKit');
        resolve(pdfBuffer);
      });
      doc.on('error', (error) => {
        console.error('❌ PDFKit error:', error);
        reject(error);
      });

      // Define colors
      const colors = {
        primary: '#2563eb',
        secondary: '#1d4ed8',
        text: '#374151',
        lightText: '#6b7280',
        background: '#f8fafc',
        border: '#e5e7eb',
        warning: '#f59e0b',
        warningBg: '#fef3c7'
      };

      // Helper function to add rounded rectangle
      const addRoundedRect = (x, y, width, height, radius = 5) => {
        doc.roundedRect(x, y, width, height, radius);
      };

      // Header
      addRoundedRect(50, 50, 495, 80, 10);
      doc.fillAndStroke(colors.primary, colors.primary);
      
      doc.fillColor('white')
         .fontSize(24)
         .font('Helvetica-Bold')
         .text('Payment Receipt', 50, 70, { align: 'center' });
      
      doc.fontSize(14)
         .font('Helvetica')
         .text('ADHD Rapid Care', 50, 100, { align: 'center' });

      // Receipt info section
      const receiptY = 150;
      addRoundedRect(50, receiptY, 495, 50, 8);
      doc.fillAndStroke(colors.background, colors.border);
      
      doc.fillColor(colors.text)
         .fontSize(16)
         .font('Helvetica-Bold')
         .text(`Receipt #${receiptData.receiptNumber}`, 70, receiptY + 15);
      
      doc.fontSize(12)
         .font('Helvetica')
         .fillColor(colors.lightText)
         .text(new Date(receiptData.paymentDate).toLocaleDateString('en-AU', {
           day: 'numeric',
           month: 'long',
           year: 'numeric'
         }), 70, receiptY + 35);

      // Patient Information Section
      let currentY = receiptY + 80;
      doc.fillColor(colors.text)
         .fontSize(16)
         .font('Helvetica-Bold')
         .text('Patient Information', 50, currentY);
      
      // Draw underline
      doc.strokeColor(colors.border)
         .lineWidth(2)
         .moveTo(50, currentY + 20)
         .lineTo(545, currentY + 20)
         .stroke();

      currentY += 35;

      // Patient info grid
      const infoItems = [
        { label: 'Patient Name', value: receiptData.patientName },
        { label: 'Patient ID', value: receiptData.patientId },
        { label: 'Date of Birth', value: receiptData.dateOfBirth || 'Not provided' },
        { label: 'Contact', value: receiptData.contactNumber || 'Not provided' }
      ];

      for (let i = 0; i < infoItems.length; i += 2) {
        const leftItem = infoItems[i];
        const rightItem = infoItems[i + 1];

        // Left box
        if (leftItem) {
          addRoundedRect(50, currentY, 240, 50, 5);
          doc.fillAndStroke('white', colors.border);
          
          doc.fillColor(colors.lightText)
             .fontSize(10)
             .font('Helvetica-Bold')
             .text(leftItem.label.toUpperCase(), 65, currentY + 10);
          
          doc.fillColor(colors.text)
             .fontSize(12)
             .font('Helvetica')
             .text(leftItem.value, 65, currentY + 25);
        }

        // Right box
        if (rightItem) {
          addRoundedRect(305, currentY, 240, 50, 5);
          doc.fillAndStroke('white', colors.border);
          
          doc.fillColor(colors.lightText)
             .fontSize(10)
             .font('Helvetica-Bold')
             .text(rightItem.label.toUpperCase(), 320, currentY + 10);
          
          doc.fillColor(colors.text)
             .fontSize(12)
             .font('Helvetica')
             .text(rightItem.value, 320, currentY + 25);
        }

        currentY += 65;
      }

      // Service Details Section
      currentY += 10;
      doc.fillColor(colors.text)
         .fontSize(16)
         .font('Helvetica-Bold')
         .text('Service Details', 50, currentY);
      
      doc.strokeColor(colors.border)
         .lineWidth(2)
         .moveTo(50, currentY + 20)
         .lineTo(545, currentY + 20)
         .stroke();

      currentY += 35;

      const serviceItems = [
        { label: 'Service', value: receiptData.serviceType || 'ADHD Consultation' },
        { label: 'Duration', value: receiptData.duration || '30 minutes' },
        { label: 'Provider', value: receiptData.providerName || 'ADHD Rapid Care' },
        { label: 'Location', value: receiptData.location || 'Online Consultation' }
      ];

      for (let i = 0; i < serviceItems.length; i += 2) {
        const leftItem = serviceItems[i];
        const rightItem = serviceItems[i + 1];

        // Left box
        if (leftItem) {
          addRoundedRect(50, currentY, 240, 50, 5);
          doc.fillAndStroke('white', colors.border);
          
          doc.fillColor(colors.lightText)
             .fontSize(10)
             .font('Helvetica-Bold')
             .text(leftItem.label.toUpperCase(), 65, currentY + 10);
          
          doc.fillColor(colors.text)
             .fontSize(12)
             .font('Helvetica')
             .text(leftItem.value, 65, currentY + 25);
        }

        // Right box
        if (rightItem) {
          addRoundedRect(305, currentY, 240, 50, 5);
          doc.fillAndStroke('white', colors.border);
          
          doc.fillColor(colors.lightText)
             .fontSize(10)
             .font('Helvetica-Bold')
             .text(rightItem.label.toUpperCase(), 320, currentY + 10);
          
          doc.fillColor(colors.text)
             .fontSize(12)
             .font('Helvetica')
             .text(rightItem.value, 320, currentY + 25);
        }

        currentY += 65;
      }

      // Payment Summary Section
      currentY += 10;
      doc.fillColor(colors.text)
         .fontSize(16)
         .font('Helvetica-Bold')
         .text('Payment Summary', 50, currentY);
      
      doc.strokeColor(colors.border)
         .lineWidth(2)
         .moveTo(50, currentY + 20)
         .lineTo(545, currentY + 20)
         .stroke();

      currentY += 35;

      // Payment summary box
      addRoundedRect(50, currentY, 495, 90, 8);
      doc.fillAndStroke('#f0f9ff', '#0ea5e9');

      // Payment rows
      const consultationFee = receiptData.consultationFee || receiptData.amount;
      const gstAmount = receiptData.gstAmount || (receiptData.amount * 0.1).toFixed(2);

      const paymentRows = [
        { label: 'Consultation Fee', amount: `$${consultationFee}` },
        { label: 'GST (10%)', amount: `$${gstAmount}` },
        { label: 'Total Amount', amount: `$${receiptData.amount}`, isTotal: true }
      ];

      let paymentY = currentY + 15;
      paymentRows.forEach((row, index) => {
        if (row.isTotal) {
          // Draw separator line
          doc.strokeColor('#0ea5e9')
             .lineWidth(1)
             .moveTo(70, paymentY - 5)
             .lineTo(525, paymentY - 5)
             .stroke();
          
          doc.font('Helvetica-Bold')
             .fontSize(14);
        } else {
          doc.font('Helvetica')
             .fontSize(12);
        }

        doc.fillColor(colors.text)
           .text(row.label, 70, paymentY);
        
        doc.text(row.amount, 70, paymentY, { align: 'right', width: 455 });
        
        paymentY += 25;
      });

      // Payment Details Section
      currentY += 110;
      doc.fillColor(colors.text)
         .fontSize(16)
         .font('Helvetica-Bold')
         .text('Payment Details', 50, currentY);
      
      doc.strokeColor(colors.border)
         .lineWidth(2)
         .moveTo(50, currentY + 20)
         .lineTo(545, currentY + 20)
         .stroke();

      currentY += 35;

      const paymentDetails = [
        { label: 'Payment Method', value: receiptData.paymentMethod || 'Credit Card' },
        { label: 'Transaction ID', value: receiptData.transactionId || 'N/A' },
        { label: 'Status', value: receiptData.status || 'Completed' },
        { label: 'Payment Date', value: new Date(receiptData.paymentDate).toLocaleDateString('en-AU') }
      ];

      for (let i = 0; i < paymentDetails.length; i += 2) {
        const leftItem = paymentDetails[i];
        const rightItem = paymentDetails[i + 1];

        // Left box
        if (leftItem) {
          addRoundedRect(50, currentY, 240, 50, 5);
          doc.fillAndStroke('white', colors.border);
          
          doc.fillColor(colors.lightText)
             .fontSize(10)
             .font('Helvetica-Bold')
             .text(leftItem.label.toUpperCase(), 65, currentY + 10);
          
          doc.fillColor(colors.text)
             .fontSize(12)
             .font('Helvetica')
             .text(leftItem.value, 65, currentY + 25);
        }

        // Right box
        if (rightItem) {
          addRoundedRect(305, currentY, 240, 50, 5);
          doc.fillAndStroke('white', colors.border);
          
          doc.fillColor(colors.lightText)
             .fontSize(10)
             .font('Helvetica-Bold')
             .text(rightItem.label.toUpperCase(), 320, currentY + 10);
          
          doc.fillColor(colors.text)
             .fontSize(12)
             .font('Helvetica')
             .text(rightItem.value, 320, currentY + 25);
        }

        currentY += 65;
      }

      // Disclaimer Section
      currentY += 10;
      addRoundedRect(50, currentY, 495, 80, 8);
      doc.fillAndStroke(colors.warningBg, colors.warning);

      doc.fillColor('#92400e')
         .fontSize(12)
         .font('Helvetica-Bold')
         .text('Important Notice', 70, currentY + 15);

      doc.fontSize(10)
         .font('Helvetica')
         .text('This is a payment receipt for services provided by ADHD Rapid Care.', 70, currentY + 35);
      
      doc.text('Official receipt for Medicare and other claims will be issued after your consultation is completed.', 70, currentY + 50);
      
      doc.text('This document serves as proof of payment only and cannot be used for Medicare reimbursement or insurance claims.', 70, currentY + 65);

      // Footer
      currentY += 100;
      addRoundedRect(50, currentY, 495, 50, 8);
      doc.fillAndStroke(colors.background, colors.border);

      doc.fillColor(colors.lightText)
         .fontSize(10)
         .font('Helvetica')
         .text(`Generated on ${new Date().toLocaleString('en-AU', {
           day: 'numeric', month: 'long', year: 'numeric',
           hour: '2-digit', minute: '2-digit'
         })}`, 50, currentY + 15, { align: 'center' });

      doc.fontSize(9)
         .fillColor('#9ca3af')
         .text(`© ${new Date().getFullYear()} ADHD Rapid Care. All rights reserved.`, 50, currentY + 30, { align: 'center' });

      // Finalize the PDF
      doc.end();

    } catch (error) {
      console.error('❌ Error generating PDF:', error);
      reject(error);
    }
  });
};

const saveReceiptPDF = async (receiptData, filename) => {
  try {
    const receiptsDir = path.join(__dirname, '../uploads/receipts');
    if (!fs.existsSync(receiptsDir)) {
      fs.mkdirSync(receiptsDir, { recursive: true });
    }

    const pdfBuffer = await generatePaymentConfirmationPDF(receiptData);
    const filePath = path.join(receiptsDir, filename);
    fs.writeFileSync(filePath, pdfBuffer);

    console.log('✅ PDF saved successfully:', filename);
    return filePath;

  } catch (error) {
    console.error('❌ Error saving PDF:', error);
    throw error;
  }
};

module.exports = {
  generatePaymentConfirmationPDF,
  saveReceiptPDF
};
