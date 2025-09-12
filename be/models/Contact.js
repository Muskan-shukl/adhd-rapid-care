const mongoose = require("mongoose");

const ContactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true, // name is mandatory
      trim: true, // remove extra spaces
    },
    message: {
      type: String,
      required: true, // message is mandatory
      trim: true, // remove extra spaces
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Contact", ContactSchema);
