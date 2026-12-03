const mongoose = require("mongoose");
const { Schema } = mongoose;
const reviewSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: "", maxlength: 1000 },
}, { timestamps: true });
reviewSchema.index({ product: 1, user: 1 }, { unique: true });
module.exports = mongoose.model("Review", reviewSchema);
