const express = require('express');
const cors = require("cors");
const userRoutes = require("./routes/userRoutes");
const PatientProfile = require('./routes/patientRoutes')
const errorHandler = require("./middlewares/errorMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); 

// Routes
app.use("/api/users", userRoutes);
app.use("/api/patients",PatientProfile)

// Error handler
app.use(errorHandler);

module.exports = app;
