const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

const generatePaymentConfirmationPDF = async (receiptData) => {
  return new Promise((resolve, reject) => {
    try {
      console.log('📄 Generating PDF with PDFKit for:', receiptData.receiptNumber);
      console.log('📊 Receipt data:', JSON.stringify(receiptData, null, 2));

      // Create a new PDF document with exact dimensions
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 0,
          bottom: 0,
          left: 0,
          right: 0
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

      // Define exact colors from target image
      const colors = {
        headerBlue: '#1e40af',      // Clear bright blue (no purple)
        successGreen: '#059669',    // Green for success message
        purposeBlue: '#DBEAFE',     // Light blue for purpose box
        purposeBorder: '#93C5FD',   // Purpose box border
        textDark: '#1F2937',        // Dark text
        textGray: '#6B7280',        // Gray text
        amountGreen: '#059669',     // Green for amount
        disclaimerRed: '#DC2626',   // Red text for disclaimer
        disclaimerBg: '#FEE2E2',    // Light red background
        disclaimerBorder: '#F87171' // Red border
      };

      // Page setup
      const pageWidth = 595; // A4 width in points
      const margin = 50;
      const contentWidth = pageWidth - (margin * 2);

      // HEADER - Blue background with white text
      doc.rect(0, 0, pageWidth, 100)
         .fill(colors.headerBlue);
      
      doc.fillColor('white')
         .fontSize(24)
         .font('Helvetica-Bold')
         .text('PAYMENT CONFIRMATION', margin, 25, { 
           width: contentWidth, 
           align: 'center' 
         });
      
      doc.fontSize(12)
         .font('Helvetica')
         .text('ADHD Rapid Care', margin, 55, { 
           width: contentWidth, 
           align: 'center' 
         });

      // SUCCESS MESSAGE
      let y = 130;
      doc.fillColor(colors.successGreen)
         .fontSize(16)
         .font('Helvetica-Bold')
         .text('Payment received for ADHD Assessment Package', margin, y, { 
           width: contentWidth, 
           align: 'center' 
         });

      // PURPOSE SECTION - Light blue box
      y += 50;
      const purposeHeight = 60;
      doc.rect(margin + 20, y, contentWidth - 40, purposeHeight)
         .fill(colors.purposeBlue)
         .stroke(colors.purposeBorder);
      
      doc.fillColor(colors.headerBlue)
         .fontSize(12)
         .font('Helvetica-Bold')
         .text('PURPOSE', margin + 35, y + 15);
      
      doc.fillColor(colors.textDark)
         .fontSize(11)
         .font('Helvetica')
         .text('Proof of payment only. Not valid for Medicare claims.', margin + 35, y + 35);

      // RECEIPT DETAILS SECTION
      y += 90;
      doc.fillColor(colors.headerBlue)
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('RECEIPT DETAILS', margin, y);
      
      // Underline
      y += 20;
      doc.strokeColor(colors.headerBlue)
         .lineWidth(2)
         .moveTo(margin, y)
         .lineTo(pageWidth - margin, y)
         .stroke();

      // Format amount correctly (convert cents to dollars)
      const formatAmount = (amount) => {
        // Handle undefined, null, or invalid amounts
        if (amount === undefined || amount === null || isNaN(amount)) {
          console.warn('⚠️ Amount is undefined/null/invalid:', amount);
          return 'AUD $0.00';
        }
        
        const numAmount = parseFloat(amount);
        const dollars = typeof numAmount === 'number' && numAmount > 999 ? (numAmount / 100) : numAmount;
        return `AUD $${dollars.toFixed(2)}`;
      };

      // Receipt details data
      const receiptDetails = [
        { label: 'Receipt Number:', value: receiptData.receiptNumber },
        { label: 'Patient Name:', value: receiptData.patientName },
        { label: 'Email Address:', value: receiptData.patientEmail || receiptData.emailAddress || 'Not provided' },
        { label: 'Amount Paid:', value: formatAmount(receiptData.amount || receiptData.amountPaid), isAmount: true },
        { label: 'Payment Date:', value: new Date(receiptData.paymentDate).toLocaleDateString('en-AU', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        }) + ' at ' + new Date(receiptData.paymentDate).toLocaleTimeString('en-AU', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })},
        { label: 'Service Description:', value: 'Payment received for ADHD Assessment Package' },
        { label: 'Payment Method:', value: receiptData.paymentMethod || 'Card' },
        { label: 'Transaction ID:', value: receiptData.transactionId || 'N/A' }
      ];

      // Create receipt details table with proper spacing
      y += 30;
      const lineHeight = 25;
      const labelWidth = 180;

      receiptDetails.forEach((item, index) => {
        const currentY = y + (index * lineHeight);
        
        // Label (left aligned)
        doc.fillColor(colors.textDark)
           .fontSize(11)
           .font('Helvetica')
           .text(item.label, margin + 20, currentY, { width: labelWidth });
        
        // Value (right aligned)
        if (item.isAmount) {
          doc.fillColor(colors.amountGreen)
             .fontSize(14)
             .font('Helvetica-Bold');
        } else {
          doc.fillColor(colors.textDark)
             .fontSize(11)
             .font('Helvetica');
        }
        
        doc.text(item.value, margin + labelWidth + 20, currentY, { 
          width: contentWidth - labelWidth - 60,
          align: 'left'
        });
      });

      // DISCLAIMER SECTION - Red box
      y += (receiptDetails.length * lineHeight) + 40;
      const disclaimerHeight = 80;
      
      doc.rect(margin + 20, y, contentWidth - 40, disclaimerHeight)
         .fill(colors.disclaimerBg)
         .stroke(colors.disclaimerBorder);

      doc.fillColor(colors.disclaimerRed)
         .fontSize(10)
         .font('Helvetica-Bold')
         .text('IMPORTANT DISCLAIMER', margin + 35, y + 10);

      doc.fontSize(9)
         .font('Helvetica')
         .text('Official receipt for Medicare and other claims will be issued after your consultation is completed.', margin + 35, y + 28, {
           width: contentWidth - 70
         });
      
      doc.text('This document serves as proof of payment only and cannot be used for Medicare reimbursement or insurance claims.', margin + 35, y + 45, {
           width: contentWidth - 70
         });

      // FOOTER
      y += disclaimerHeight + 40;
      doc.fillColor(colors.textGray)
         .fontSize(9)
         .font('Helvetica')
         .text(`Generated on ${new Date().toLocaleDateString('en-AU', {
           day: 'numeric', 
           month: 'long', 
           year: 'numeric'
         })} at ${new Date().toLocaleTimeString('en-AU', {
           hour: '2-digit', 
           minute: '2-digit'
         })}`, margin, y, { 
           width: contentWidth, 
           align: 'center' 
         });

      doc.fontSize(8)
         .text(`© ${new Date().getFullYear()} ADHD Rapid Care. All rights reserved.`, margin, y + 15, { 
           width: contentWidth, 
           align: 'center' 
         });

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
    
    // Ensure directory exists with proper permissions
    if (!fs.existsSync(receiptsDir)) {
      console.log('📁 Creating receipts directory...');
      fs.mkdirSync(receiptsDir, { recursive: true, mode: 0o755 });
    }

    // Check if directory is writable
    try {
      fs.accessSync(receiptsDir, fs.constants.W_OK);
    } catch (accessError) {
      console.error('❌ Directory not writable:', receiptsDir);
      console.error('💡 Run: sudo chmod -R 777 /opt/lampp/htdocs/adhd-rapid-care/be/uploads/');
      throw new Error(`Directory not writable: ${receiptsDir}. Please check file permissions.`);
    }

    const pdfBuffer = await generatePaymentConfirmationPDF(receiptData);
    const filePath = path.join(receiptsDir, filename);
    
    console.log('💾 Saving PDF to:', filePath);
    fs.writeFileSync(filePath, pdfBuffer, { mode: 0o644 });

    console.log('✅ PDF saved successfully:', filename);
    return filePath;

  } catch (error) {
    console.error('❌ Error saving PDF:', error);
    
    // Provide helpful permission fix suggestions
    if (error.code === 'EACCES') {
      console.error('🔧 Permission denied. Try running:');
      console.error('   sudo chmod -R 777 /opt/lampp/htdocs/adhd-rapid-care/be/uploads/');
      console.error('   sudo chown -R www-data:www-data /opt/lampp/htdocs/adhd-rapid-care/be/uploads/');
    }
    
    throw error;
  }
};

module.exports = {
  generatePaymentConfirmationPDF,
  saveReceiptPDF
};
