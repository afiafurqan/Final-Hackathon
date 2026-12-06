import mongoose from "mongoose";
const statuses = ["Requested", "Accepted", "On the way", "In Progress", "Completed", "Cancelled"];
const schema = new mongoose.Schema({
  trackingNumber: { type: String, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  serviceName: String,
  category: String,
  price: Number,
  area: String,
  address: String,
  scheduledAt: Date,
  notes: String,
  status: { type: String, enum: statuses, default: "Requested" },
  statusHistory: [{
    status: { type: String, enum: statuses },
    note: String,
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    at: { type: Date, default: Date.now }
  }]
}, { timestamps: true });
schema.index({ customer: 1, createdAt: -1 });
export default mongoose.model("Booking", schema);
