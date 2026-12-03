const mongoose = require("mongoose");
const { Schema } = mongoose;

const orderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    title: String,
    price: Number,
  }],
  total: { type: Number, required: true },
  status: { type: String, enum: ["en attente", "payée", "terminée", "annulée"], default: "payée" },
  paymentMethod: { type: String, default: "Carte bancaire (simulation)" },
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
