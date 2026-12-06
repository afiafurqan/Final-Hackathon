import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Service from "./models/Service.js";

await connectDB();
const accounts = [
  { name: "Sahulat Admin", email: "admin@sahulat.local", password: "Admin123!", role: "Admin", providerStatus: "NotApplied" },
  { name: "Demo Provider", email: "provider@sahulat.local", password: "Provider123!", role: "Provider", providerStatus: "Verified", providerCategory: "Home Cleaning" },
  { name: "Demo Customer", email: "customer@sahulat.local", password: "Customer123!", role: "Customer", providerStatus: "NotApplied" }
];
for (const a of accounts) {
  if (!await User.findOne({ email: a.email })) {
    const { password, ...rest } = a;
    await User.create({ ...rest, password: await bcrypt.hash(password, 12) });
  }
}
const services = [
  ["Home Cleaning", "Home Services", "Fresh, detailed cleaning for your home.", 1800, "🧹"],
  ["Plumbing", "Home Services", "Repairs, fittings and leak fixes.", 1200, "🔧"],
  ["Electrician", "Home Services", "Safe electrical repairs and installation.", 1500, "💡"],
  ["AC Service", "Home Services", "Cooling system inspection and service.", 2200, "❄️"],
  ["Doctor Consultation", "Health", "Book a general health consultation.", 2500, "🩺"],
  ["Math Tutoring", "Tutoring", "One-to-one learning support.", 1000, "📚"]
];
for (const [name, category, description, price, icon] of services) {
  if (!await Service.findOne({ name })) await Service.create({ name, category, description, price, icon });
}
console.log("Seed complete. Demo credentials are listed in README.md");
process.exit(0);
