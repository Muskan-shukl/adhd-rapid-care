const Contact = require('../models/Contact.js');

// Get nurse profile
exports.createContact = async (req, res) => {
   try {
    const contact = new Contact(req.body);
    await contact.save();
    res.status(201).json({ success: true, data: contact });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
