import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";

const router = express.Router();

// -------------------- SIGNUP --------------------
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password required",
      });
    }

    const existing = await Customer.findOne({ email });
    if (existing) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const customer = await Customer.create({
      name,
      email,
      password: hashedPassword, 
    });

    res.status(201).json({
      message: "Signup successful",
      customer,
    });

  } catch (err) {
    console.error("Signup error:", err);
    res.status(400).json({ message: err.message });
  }
});
// -------------------- LOGIN --------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // ✅ Validation
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password required",
      });
    }

    //  Find user
    const customer = await Customer.findOne({ email });
    if (!customer) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // Compare password (FIXED )
    const match = await bcrypt.compare(password, customer.password);

    if (!match) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    //  Generate token
    const token = jwt.sign(
      {
        id: customer._id,
        email: customer.email,
        role: "customer",
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    // Success response
    res.json({
      message: "Login successful ✅",
      token,
      user: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        role: "customer",
      },
    });

  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;