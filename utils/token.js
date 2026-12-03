const jwt = require("jsonwebtoken");
const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
const publicUser = (u) => ({
  _id: u._id, name: u.name, email: u.email, role: u.role,
  wishlist: (u.wishlist || []).map((w) => String(w._id || w)), createdAt: u.createdAt,
});
module.exports = { signToken, publicUser };
