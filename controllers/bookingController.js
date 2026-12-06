import Booking from "../models/Booking.js";
import Service from "../models/Service.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

const valid = ["Requested", "Accepted", "On the way", "In Progress", "Completed", "Cancelled"];

export async function createBooking(req, res) {
  const { serviceId, area, address, scheduledAt, notes } = req.body;
  const service = await Service.findOne({ _id: serviceId, active: true });
  if (!service) return res.status(404).json({ message: "Service not found" });
  const count = await Booking.countDocuments();
  const trackingNumber = `SH-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;
  const booking = await Booking.create({
    trackingNumber, customer: req.user._id, service: service._id, serviceName: service.name,
    category: service.category, price: service.price, area, address, scheduledAt, notes,
    statusHistory: [{ status: "Requested", note: "Booking requested", changedBy: req.user._id }]
  });
  await Notification.create({ user: req.user._id, title: "Booking received", message: `Your booking ${trackingNumber} has been created.`, booking: booking._id });
  const providers = await User.find({ role: "Provider", providerStatus: "Verified" }).select("_id");
  if (providers.length) await Notification.insertMany(providers.map(p => ({ user: p._id, title: "New service request", message: `${service.name} request in ${area || "your area"}`, booking: booking._id })));
  res.status(201).json({ booking });
}

export async function listBookings(req, res) {
  const filter = req.user.role === "Admin" ? {} :
    req.user.role === "Provider" ? { $or: [{ provider: req.user._id }, { provider: null, status: "Requested" }] } : { customer: req.user._id };
  const bookings = await Booking.find(filter).populate("customer", "name email").populate("provider", "name").sort({ createdAt: -1 });
  res.json({ bookings });
}

export async function getBooking(req, res) {
  const booking = await Booking.findById(req.params.id).populate("customer", "name email").populate("provider", "name").populate("service");
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  const owns = booking.customer?._id.toString() === req.user._id.toString() ||
    booking.provider?._id.toString() === req.user._id.toString();
  if (req.user.role !== "Admin" && !owns) return res.status(403).json({ message: "Not your booking" });
  res.json({ booking });
}

export async function updateStatus(req, res) {
  const { status, note = "" } = req.body;
  if (!valid.includes(status)) return res.status(400).json({ message: "Invalid status" });
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  if (req.user.role === "Customer") {
    if (booking.customer.toString() !== req.user._id.toString() || !["Cancelled"].includes(status) || !["Requested", "Accepted"].includes(booking.status))
      return res.status(403).json({ message: "Customer cannot make this status change" });
  } else if (req.user.role === "Provider") {
    if (booking.provider && booking.provider.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Booking belongs to another provider" });
    if (req.user.providerStatus !== "Verified") return res.status(403).json({ message: "Provider must be verified" });
    const transitions = { Requested: ["Accepted"], Accepted: ["On the way"], "On the way": ["In Progress"], "In Progress": ["Completed"] };
    if (!transitions[booking.status]?.includes(status)) return res.status(400).json({ message: "Invalid status transition" });
    if (!booking.provider) booking.provider = req.user._id;
  } else if (req.user.role !== "Admin") return res.status(403).json({ message: "Access denied" });

  booking.status = status;
  booking.statusHistory.push({ status, note, changedBy: req.user._id, at: new Date() });
  await booking.save();
  await Notification.create({ user: booking.customer, title: "Booking updated", message: `${booking.trackingNumber}: ${status}`, booking: booking._id });
  res.json({ booking });
}

export async function publicTracking(req, res) {
  const booking = await Booking.findOne({ trackingNumber: req.params.trackingNumber }).select("trackingNumber serviceName category status statusHistory createdAt");
  if (!booking) return res.status(404).json({ message: "Tracking number not found" });
  res.json({ booking });
}
