import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import User from "../models/User.js";

export async function payBooking(req, res) {
  const { idempotencyKey } = req.body;
  if (!idempotencyKey || idempotencyKey.length < 8) return res.status(400).json({ message: "A unique idempotencyKey (at least 8 chars) is required" });
  const existing = await Payment.findOne({ idempotencyKey });
  if (existing) return res.json({ payment: existing, duplicate: true });
  const booking = await Booking.findById(req.params.bookingId);
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  if (booking.customer.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not your booking" });
  if (!["Completed", "Accepted", "In Progress", "On the way"].includes(booking.status)) return res.status(400).json({ message: "Booking must be accepted before payment" });
  if (await Payment.findOne({ booking: booking._id })) return res.status(409).json({ message: "Booking already paid" });
  const user = await User.findById(req.user._id);
  if (user.walletBalance < booking.price) return res.status(400).json({ message: "Insufficient wallet balance" });
  user.walletBalance -= booking.price;
  await user.save();
  try {
    const payment = await Payment.create({ booking: booking._id, customer: user._id, amount: booking.price,
      idempotencyKey, receiptNumber: `SR-${Date.now()}` });
    res.status(201).json({ payment, walletBalance: user.walletBalance });
  } catch (err) {
    user.walletBalance += booking.price;
    await user.save();
    if (err.code === 11000) {
      const payment = await Payment.findOne({ idempotencyKey });
      return res.json({ payment, duplicate: true });
    }
    throw err;
  }
}

export async function getReceipt(req, res) {
  const payment = await Payment.findOne({ booking: req.params.bookingId }).populate("booking");
  if (!payment) return res.status(404).json({ message: "Receipt not found" });
  if (req.user.role !== "Admin" && payment.customer.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Access denied" });
  res.json({ payment });
}
