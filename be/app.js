const express = require("express");
const cors = require("cors");

const errorMiddleware = require("./middlewares/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json());



// Error handler
app.use(errorMiddleware);

module.exports = app;
