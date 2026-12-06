import { Router } from "express";
import multer from "multer";
import { protect, allow } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import User from "../models/User.js";
import Service from "../models/Service.js";
import Notification from "../models/Notification.js";
import { register, login, me } from "../controllers/authController.js";
import { apply, myApplication, listApplications, reviewApplication } from "../controllers/providerController.js";
import { createBooking, listBookings, getBooking, updateStatus, publicTracking } from "../controllers/bookingController.js";
import { payBooking, getReceipt } from "../controllers/paymentController.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.post("/auth/register", asyncHandler(register));
router.post("/auth/login", asyncHandler(login));
router.get("/auth/me", protect, asyncHandler(me));

router.get("/services", asyncHandler(async (req, res) => res.json({ services: await Service.find({ active: true }).sort({ category: 1 }) })));
router.post("/providers/apply", protect, allow("Provider"), upload.single("document"), asyncHandler(apply));
router.get("/providers/me", protect, allow("Provider"), asyncHandler(myApplication));
router.get("/admin/providers", protect, allow("Admin"), asyncHandler(listApplications));
router.patch("/admin/providers/:id/review", protect, allow("Admin"), asyncHandler(reviewApplication));

router.post("/bookings", protect, allow("Customer"), asyncHandler(createBooking));
router.get("/bookings", protect, asyncHandler(listBookings));
router.get("/bookings/:id", protect, asyncHandler(getBooking));
router.patch("/bookings/:id/status", protect, asyncHandler(updateStatus));
router.get("/tracking/:trackingNumber", asyncHandler(publicTracking));

router.post("/payments/:bookingId", protect, allow("Customer"), asyncHandler(payBooking));
router.get("/payments/:bookingId", protect, asyncHandler(getReceipt));

router.get("/notifications", protect, asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json({ notifications, unreadCount: await Notification.countDocuments({ user: req.user._id, read: false }) });
}));
router.patch("/notifications/:id/read", protect, asyncHandler(async (req, res) => {
  const item = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true }, { new: true });
  if (!item) return res.status(404).json({ message: "Notification not found" });
  res.json({ notification: item });
}));

router.get("/admin/stats", protect, allow("Admin"), asyncHandler(async (req, res) => {
  const { default: Booking } = await import("../models/Booking.js");
  const [total, byStatus, byCategory, byArea, revenue, users, pendingProviders] = await Promise.all([
    Booking.countDocuments(),
    Booking.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Booking.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    Booking.aggregate([{ $group: { _id: "$area", count: { $sum: 1 } } }]),
    (await import("../models/Payment.js")).default.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
    User.countDocuments(),
    User.countDocuments({ role: "Provider", providerStatus: "Pending" })
  ]);
  res.json({ total, byStatus, byCategory, byArea, revenue: revenue[0]?.total || 0, users, pendingProviders });
}));
export default router;
