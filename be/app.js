const express = require('express');
const cors = require("cors");
const userRoutes = require("./routes/userRoutes");
const patientRoutes = require('./routes/patientRoutes');
const adminRoutes = require('./routes/adminRoutes');
const errorHandler = require("./middlewares/errorMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); 

// Routes
app.use("/api/users", userRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/admin", adminRoutes);


// Error handler
app.use(errorHandler);

module.exports = app;
