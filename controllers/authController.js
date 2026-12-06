import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { makeToken } from "../utils/token.js";

const safe = user => ({ id: user._id, name: user.name, email: user.email, phone: user.phone,
  role: user.role, walletBalance: user.walletBalance, providerStatus: user.providerStatus });

export async function register(req, res) {
  const { name, email, password, phone, role = "Customer", inviteCode } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required" });
  if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
  if (!["Customer", "Provider", "Admin"].includes(role)) return res.status(400).json({ message: "Invalid role" });
  if (role === "Admin" && inviteCode !== process.env.ADMIN_INVITE_CODE) return res.status(403).json({ message: "Invalid admin invite code" });
  if (await User.findOne({ email })) return res.status(409).json({ message: "Email already registered" });
  const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 12), role });
  res.status(201).json({ token: makeToken(user._id), user: safe(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || "").toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(password || "", user.password))) return res.status(401).json({ message: "Incorrect email or password" });
  res.json({ token: makeToken(user._id), user: safe(user) });
}

export async function me(req, res) { res.json({ user: safe(req.user) }); }
