import express from "express";
const router = express.Router();

// ✅ POST Dining Booking
router.post("/book-dining", async (req, res) => {
  try {
    const { name, email, phone, date, time, guests, venue } = req.body;

    // ✅ Validation
    if (!name || !email || !phone || !date || !time || !guests || !venue) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // ✅ Debug log
    console.log("🍽️ Dining booking received:", req.body);

    // ✅ Response
    res.status(200).json({
      success: true,
      message: "Dining booking successful",
      data: req.body,
    });

  } catch (error) {
    console.error("❌ Dining booking error:", error);

    res.status(500).json({
      success: false,
      message: "Error booking dining",
      error: error.message,
    });
  }
});

export default router;