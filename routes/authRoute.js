import express from "express";
import Admin from "../models/Admin.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = express.Router();


// CREATE DEFAULT ADMIN FROM .env (FIXED)
export const ensureAdminExist = async () => {
  try {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.log("❌ Missing ADMIN_EMAIL or ADMIN_PASSWORD in .env");
      return;
    }

    const existingAdmin = await Admin.findOne({ email });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(password, 10);

      await Admin.create({
        email,
        password: hashedPassword,
      });

      console.log("✅ Admin created");
    } else {
      //  FIX: repair broken admin (IMPORTANT)
      if (!existingAdmin.password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        existingAdmin.password = hashedPassword;
        await existingAdmin.save();

        console.log("🔄 Admin password fixed");
      } else {
        console.log("✅ Admin exists");
      }
    }
  } catch (error) {
    console.error("❌ Admin creation error:", error);
  }
};


//  ADMIN LOGIN (SAFE VERSION)
router.post("/admin-login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password required",
      });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found",
      });
    }

    // VERY IMPORTANT FIX
    if (!admin.password || typeof admin.password !== "string") {
      return res.status(500).json({
        message: "Admin password corrupted. Reset DB.",
      });
    }

    //  Compare password safely
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    //  Generate token
    const token = jwt.sign(
      { id: admin._id, role: "admin" },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      admin: {
        id: admin._id,
        email: admin.email,
      },
    });

  } catch (err) {
    console.error("❌ Login error FULL:", err);

    res.status(500).json({
      message: "Server error",
      error: err.message, 
    });
  }
});

export default router;