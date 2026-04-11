import express from "express";

const router = express.Router();

// ======================
// SEND CONTACT MESSAGE
// ======================
router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // ✅ Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // ✅ Debug log
    console.log("📩 Contact message received:", { name, email, message });

    // ✅ Success response
    return res.status(200).json({
      success: true,
      message: "Message sent successfully",
      data: { name, email, message },
    });

  } catch (err) {
    console.error("❌ Contact error:", err);

    return res.status(500).json({
      success: false,
      message: "Error sending message",
      error: err.message,
    });
  }
});

export default router;