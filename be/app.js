const express = require('express');
const cors = require("cors");
const path = require('path');
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const patientRoutes = require('./routes/patientRoutes');
const availabilityRoutes = require('./routes/availabilityRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const patientSessionRoutes = require('./routes/patientSessionRoutes');
const errorHandler = require("./middlewares/errorMiddleware");
const assessment = require('./routes/assessmentRoutes')
const doctorRoutes = require('./routes/doctorRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const referralRoutes = require('./routes/referralRoutes');
const receiptRoutes = require('./routes/receiptRoutes');
const officialReceiptRoutes = require('./routes/officialReceiptRoutes');
const diagnosisHistoryRoutes = require('./routes/diagnosisHistoryRoutes.js');
const nurseSessionRoutes = require('./routes/nurseSessionRoutes');
const weeklyMonitoringRoutes = require('./routes/weeklyMonitoringRoutes');
const monthlyAssessmentRoutes = require('./routes/monthlyAssessmentRoutes');
const courseRoutes = require('./routes/courseRoutes');
const { scheduleCronJobs } = require('./utils/cronJobs');
const cron = require('node-cron');
const { runMonthlyAssessment } = require('./cron/montlyAssessment');
const multer = require('multer');
const fs = require('fs');
const contactRoutes = require("./routes/contactRoutes.js")
const priceRoutes = require("./routes/priceRoutes.js")

const smsWebhook = require('./routes/smsWebhook');
const sendWeeklyQuestions = require('./cron/sendQuestionSMS');
const sendReminder = require('./cron/sendReminder');
const { router: smsWebhookRouter } = require('./routes/smsWebhook');
const { runAIAnalysis } = require('./controllers/aiAnalysisController.js')
const nurseRoutes = require('./routes/nurseRoutes');
const gaRoutes = require("./googleAnlyst/gaRoutes.js")



const app = express();

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));



// Middleware
app.use(cors());

// IMPORTANT: Handle Stripe webhook before body parsing middleware
// Stripe webhook needs raw body for signature verification
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

// Body parsing middleware for all other routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Payment routes AFTER body parsing middleware
app.use("/api/payments", paymentRoutes); 

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = 'uploads/images/';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});



const fileFilter = (req, file, cb) => {
  // Accept only images
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Routes

app.use("/api/ga", gaRoutes);
app.use("/api/users", userRoutes);
app.use("/api/course", courseRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/admin/sessions", sessionRoutes);
app.use("/api/sessions", patientSessionRoutes);
app.use("/api/assessment", assessment);
app.use("/api/doctors", doctorRoutes);
app.use('/api', notificationRoutes);
app.use('/api/referrals', referralRoutes);
app.use('/api/receipts', receiptRoutes);
app.use('/api/official-receipts', officialReceiptRoutes);
app.use('/api/diagnosis-history', diagnosisHistoryRoutes);
app.use('/api/nurse-sessions', nurseSessionRoutes);
app.use('/api/weekly-monitoring', weeklyMonitoringRoutes);
app.use('/api/monthly-assessments', monthlyAssessmentRoutes);
app.use('/api/sms-webhook', smsWebhookRouter);
app.use('/api/nurses', nurseRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/prices', priceRoutes);

// cron.schedule('0 9 * * MON', async () => {
//     console.log(':outbox_tray: Sending weekly ADHD check-in questions...');
//     await sendWeeklyQuestions(); // This should be an exported function
//   });

// cron.schedule('* * * * *', sendReminder); // in every 15 minutes

// cron.schedule('0 0 * * *', runMonthlyAssessment);   //for 12:00 AM Daily

// cron.schedule('0 * * * *', runAIAnalysis); // runs every 1 hour


// run cron in every minute

// cron.schedule('* * * * *', runMonthlyAssessment); // runs every 1 minute

// cron.schedule('* * * * *', runAIAnalysis); // runs every 1 minute

// cron.schedule('* * * * *', async () => {
//   console.log(':outbox_tray: Sending weekly ADHD check-in questions...');
//   await sendWeeklyQuestions();
// });

// cron.schedule('* * * * *', sendReminder);

// Start cron jobs
scheduleCronJobs();

// Serve static files from React build directory
app.use(express.static(path.join(__dirname, '../fe/build')));

// Serve uploaded images from public/images directory
app.use('/images', express.static(path.join(__dirname, '../fe/public/images')));

// Serve static files
app.use('/uploads', express.static('uploads'));

// Error handler
app.use(errorHandler);

module.exports = app;
