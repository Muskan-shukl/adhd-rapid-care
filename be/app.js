const express = require('express');
const cors = require("cors");
const path = require('path');
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const patientRoutes = require('./routes/patientRoutes');
const availabilityRoutes = require('./routes/availabilityRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const errorHandler = require("./middlewares/errorMiddleware");
const assessment = require('./routes/assessmentRoutes')
const doctorRoutes = require('./routes/doctorRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); 

// Routes
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin/sessions", sessionRoutes);
app.use("/api/assessment", assessment)
app.use('/api/doctor', doctorRoutes);

// Serve static files from React build directory
app.use(express.static(path.join(__dirname, '../fe/build')));

// Serve uploaded images from public/images directory
app.use('/images', express.static(path.join(__dirname, '../fe/public/images')));

// Handle React routing - serve index.html for any non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../fe/build/index.html'));
});

// Error handler
app.use(errorHandler);

module.exports = app;
