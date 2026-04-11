import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import "dotenv/config";

//  MODELS (Ensure these paths are correct)
import Customer from "./models/Customer.js";
import Room from "./models/Room.js";
import Booking from "./models/Booking.js";

//  ROUTES IMPORT
import adminRoutes from "./routes/adminRooms.js"; 
import bookingRoutes from "./routes/adminRoomRoute.js";
import roomRoutes from "./routes/roomRoute.js"; 

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// DATABASE CONNECTION
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// ======================
// AUTH ROUTES
// ======================
app.post("/api/customer/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await Customer.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newCustomer = new Customer({ name, email, password: hashedPassword });
    await newCustomer.save();
    res.status(201).json({ message: "Signup successful" });
  } catch (err) {
    res.status(500).json({ message: "Server Error during signup" });
  }
});

app.post("/api/customer/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await Customer.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || "your_secret_key", { expiresIn: "1d" });
    res.json({ token, user: { name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: "Login Error" });
  }
});

// ======================
//  ROUTES MIDDLEWARE
// ======================

// 1. BOOKINGS
// http://localhost:5000/api/bookings/details/:room_id
app.use("/api/bookings", bookingRoutes);

// 2. ADMIN (CRUD for rooms)
app.use("/api/admin", adminRoutes);

// 3. GENERAL ROOM INFORMATION
app.use("/api/rooms", roomRoutes); 

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server: http://localhost:${PORT}`));