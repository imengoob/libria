const mongoose = require("mongoose");
const messageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true },
  subject: { type: String, default: "" },
  text: { type: String, required: true, maxlength: 3000 },
  read: { type: Boolean, default: false },
}, { timestamps: true });
module.exports = mongoose.model("Message", messageSchema);
