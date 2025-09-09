const nodemailer = require('nodemailer');

// Configure the transporter. Replace with your actual email and password or use environment variables for security.
const transporter = nodemailer.createTransport({
  host: 'smtp.zoho.com', // Zoho SMTP server
  port: 587, // Zoho SMTP port
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  }
});

/**
 * Send an email
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} text - Email body (plain text)
 */
async function sendMail(to, subject, text) {
  const mailOptions = {
    from: process.env.EMAIL_USER || 'your_email@gmail.com',
    to,
    subject,
    text
  };

  return transporter.sendMail(mailOptions);
}

module.exports = sendMail; 