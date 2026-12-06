import mongoose from "mongoose";
const schema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  idempotencyKey: { type: String, required: true, unique: true },
  receiptNumber: { type: String, unique: true },
  method: { type: String, default: "Sahulat Wallet" },
  status: { type: String, enum: ["Paid"], default: "Paid" }
}, { timestamps: true });
export default mongoose.model("Payment", schema);
