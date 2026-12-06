import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  description: String,
  price: { type: Number, required: true, min: 0 },
  duration: { type: String, default: "1 hour" },
  icon: { type: String, default: "✨" },
  active: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model("Service", schema);
