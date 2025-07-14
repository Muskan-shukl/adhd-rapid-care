const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

// Configuration for different environments
const getPuppeteerConfig = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const isServer = process.env.SERVER_ENV === 'true';
  
  let config = {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--single-process', // <- this one doesn't work in Windows
      '--disable-gpu'
    ]
  };

  // If running on server, try to find Chrome executable
  if (isProduction || isServer) {
    const chromePaths = [
      '/usr/bin/google-chrome-stable',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium-browser',
      '/usr/bin/chromium',
      '/snap/bin/chromium',
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
    ];

    for (const chromePath of chromePaths) {
      if (fs.existsSync(chromePath)) {
        config.executablePath = chromePath;
        break;
      }
    }
  }

  return config;
};

const generatePaymentConfirmationPDF = async (receiptData) => {
  let browser;

  try {
    const puppeteerConfig = getPuppeteerConfig();
    console.log('🚀 Launching Puppeteer with config:', JSON.stringify(puppeteerConfig, null, 2));
    
    browser = await puppeteer.launch(puppeteerConfig);

    const page = await browser.newPage();

    // Generate clean HTML
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          html, body {
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
            color: #374151;
            background-color: #ffffff;
            height: auto;
            overflow: hidden;
          }

          .receipt-container {
            max-width: 580px;
            margin: 20px auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
            border: 2px solid #e5e7eb;
            overflow: hidden;
            page-break-inside: avoid;
            break-inside: avoid;
          }

          .header {
            text-align: center;
            background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
            color: white;
            padding: 25px 20px;
          }

          .title {
            font-size: 26px;
            font-weight: 700;
            margin: 0 0 8px 0;
            letter-spacing: 1px;
            text-transform: uppercase;
          }

          .subtitle {
            font-size: 14px;
            font-weight: 500;
            margin: 0;
            color: rgba(255, 255, 255, 0.95);
          }

          .content-body {
            padding: 24px;
          }

          .success-message {
            text-align: center;
            margin-bottom: 20px;
          }

          .success-text {
            color: #059669;
            font-size: 16px;
            font-weight: 600;
            margin: 0;
          }

          .purpose-box {
            background: #dbeafe;
            border: 2px solid #3b82f6;
            border-radius: 12px;
            padding: 16px;
            margin: 20px 0;
            text-align: center;
          }

          .purpose-title {
            font-size: 13px;
            font-weight: 700;
            color: #1e40af;
            margin: 0 0 4px 0;
            text-transform: uppercase;
          }

          .purpose-text {
            font-size: 12px;
            font-weight: 600;
            color: #1e40af;
          }

          .details-section {
            background-color: #f8fafc;
            border-radius: 12px;
            padding: 20px;
            border: 2px solid #e2e8f0;
            margin: 20px 0;
          }

          .details-title {
            font-size: 16px;
            font-weight: 700;
            color: #1f2937;
            margin-bottom: 16px;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 8px;
            text-transform: uppercase;
          }

          .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #e2e8f0;
            font-size: 13px;
          }

          .detail-label {
            font-weight: 600;
            color: #4b5563;
          }

          .detail-value {
            font-weight: 500;
            color: #1f2937;
            text-align: right;
          }

          .amount-highlight {
            font-size: 18px;
            font-weight: 700;
            color: #059669;
            background: #f0fdf4;
            padding: 4px 10px;
            border-radius: 6px;
            border: 1px solid #bbf7d0;
          }

          .receipt-number {
            font-family: 'Courier New', monospace;
            background: #f1f5f9;
            padding: 4px 8px;
            border-radius: 5px;
            border: 1px solid #cbd5e1;
          }

          .disclaimer {
            background: #fee2e2;
            border: 2px solid #f87171;
            border-radius: 12px;
            padding: 16px;
            margin: 20px 0;
            text-align: center;
          }

          .disclaimer-title {
            font-size: 13px;
            font-weight: 700;
            color: #dc2626;
            margin-bottom: 8px;
            text-transform: uppercase;
          }

          .disclaimer-text {
            font-size: 12px;
            color: #dc2626;
            font-weight: 500;
            line-height: 1.4;
          }

          .footer {
            text-align: center;
            margin-top: 20px;
            padding-top: 16px;
            border-top: 2px solid #e5e7eb;
            color: #6b7280;
          }

          .footer-date {
            font-size: 12px;
            margin: 0 0 6px 0;
            font-weight: 500;
          }

          .footer-copyright {
            font-size: 10px;
            margin: 0;
            font-weight: 400;
          }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="header">
            <h1 class="title">Payment Confirmation</h1>
            <p class="subtitle">ADHD Rapid Care</p>
          </div>

          <div class="content-body">
            <div class="success-message">
              <h2 class="success-text">Payment received for ADHD Assessment Package</h2>
            </div>

            <div class="purpose-box">
              <h3 class="purpose-title">Purpose</h3>
              <p class="purpose-text">Proof of payment only. Not valid for Medicare claims.</p>
            </div>

            <div class="details-section">
              <h3 class="details-title">Receipt Details</h3>

              <div class="detail-row">
                <span class="detail-label">Receipt Number:</span>
                <span class="detail-value receipt-number">${receiptData.receiptNumber}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Patient Name:</span>
                <span class="detail-value">${receiptData.patientName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Email Address:</span>
                <span class="detail-value">${receiptData.patientEmail}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Amount Paid:</span>
                <span class="detail-value amount-highlight">${receiptData.currency} $${receiptData.amountPaid.toFixed(2)}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Payment Date:</span>
                <span class="detail-value">${new Date(receiptData.paymentDate).toLocaleString('en-AU', {
      day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Service Description:</span>
                <span class="detail-value">${receiptData.serviceDescription || 'Payment received for ADHD Assessment Package'}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Payment Method:</span>
                <span class="detail-value">${receiptData.paymentMethod}</span>
              </div>
              ${receiptData.transactionId ? `
              <div class="detail-row">
                <span class="detail-label">Transaction ID:</span>
                <span class="detail-value receipt-number">${receiptData.transactionId}</span>
              </div>` : ''}
            </div>

            <div class="disclaimer">
              <h3 class="disclaimer-title">Important Disclaimer</h3>
              <p class="disclaimer-text">
                Official receipt for Medicare and other claims will be issued after your consultation is completed.
                <br />
                This document serves as proof of payment only and cannot be used for Medicare reimbursement or insurance claims.
              </p>
            </div>

            <div class="footer">
              <p class="footer-date">Generated on ${new Date().toLocaleString('en-AU', {
      day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })}</p>
              <p class="footer-copyright">© ${new Date().getFullYear()} ADHD Rapid Care. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    });

    return pdfBuffer;

  } catch (error) {
    console.error('❌ PDF generation error:', error);
    throw error;
  } finally {
    if (browser) await browser.close();
  }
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
