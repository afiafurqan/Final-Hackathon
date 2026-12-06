import { v2 as cloudinary } from "cloudinary";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

export async function apply(req, res) {
  if (req.user.role !== "Provider") return res.status(403).json({ message: "Create a Provider account first" });
  if (req.user.providerStatus === "Verified") return res.status(400).json({ message: "Already verified" });
  const { category } = req.body;
  if (!category || !req.file) return res.status(400).json({ message: "Category and document are required" });
  if (!process.env.CLOUDINARY_CLOUD_NAME) return res.status(503).json({ message: "Document upload is not configured. Add Cloudinary environment variables." });
  cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
  const uploaded = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: "sahulat/provider-documents", resource_type: "auto" }, (err, result) => err ? reject(err) : resolve(result));
    stream.end(req.file.buffer);
  });
  req.user.providerCategory = category;
  req.user.providerDocumentUrl = uploaded.secure_url;
  req.user.providerStatus = "Pending";
  await req.user.save();
  res.status(201).json({ message: "Application submitted for review", providerStatus: req.user.providerStatus });
}

export async function myApplication(req, res) {
  res.json({ providerStatus: req.user.providerStatus, category: req.user.providerCategory, documentUrl: req.user.providerDocumentUrl });
}

export async function listApplications(req, res) {
  const users = await User.find({ role: "Provider", providerStatus: "Pending" }).select("-password");
  res.json({ providers: users });
}

export async function reviewApplication(req, res) {
  const { decision } = req.body;
  if (!["Verified", "Rejected"].includes(decision)) return res.status(400).json({ message: "Decision must be Verified or Rejected" });
  const provider = await User.findOne({ _id: req.params.id, role: "Provider" });
  if (!provider) return res.status(404).json({ message: "Provider not found" });
  provider.providerStatus = decision;
  await provider.save();
  await Notification.create({ user: provider._id, title: `Application ${decision}`, message: `Your provider application was ${decision.toLowerCase()}.` });
  res.json({ message: `Provider ${decision.toLowerCase()}`, providerStatus: decision });
}
