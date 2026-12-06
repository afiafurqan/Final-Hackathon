import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  phone: { type: String, default: "" },
  role: { type: String, enum: ["Customer", "Provider", "Admin"], default: "Customer" },
  walletBalance: { type: Number, default: 5000, min: 0 },
  providerStatus: { type: String, enum: ["NotApplied", "Pending", "Verified", "Rejected"], default: "NotApplied" },
  providerDocumentUrl: String,
  providerCategory: String
}, { timestamps: true });

export default mongoose.model("User", userSchema);
