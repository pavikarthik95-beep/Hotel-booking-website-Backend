import express from "express";
import Booking from "../models/Booking.js";
import Room from "../models/Room.js";

const router = express.Router();

// ======================
// 1. CREATE BOOKING
// ======================
router.post("/", async (req, res) => {
  try {
    const {
      room_id,
      customer_name,
      customer_emailId,
      customer_mobileNo,
      check_in_date,
      check_out_date,
      adults,
      children,
      amount,
      paymentMethod
    } = req.body;

    console.log("📥 Booking Request:", req.body);

    //  VALIDATION
    if (!room_id || !customer_name || !customer_emailId || !check_in_date || !check_out_date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) {
      return res.status(400).json({
        message: "Check-in date cannot be in the past"
      });
    }

    if (checkOut <= checkIn) {
      return res.status(400).json({
        message: "Check-out must be after check-in"
      });
    }

    // ======================
    //  CHECK ROOM EXISTS
    // ======================
    const room = await Room.findOne({ room_id: Number(room_id) });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    // ======================
    //  CHECK ROOM STATUS
    // ======================
    if (room.status === "booked") {
      return res.status(400).json({
        message: "Room already booked"
      });
    }

    // ======================
    //  CHECK DATE CONFLICT
    // ======================
    const existingBooking = await Booking.findOne({
      room_id: Number(room_id),
      $or: [
        {
          check_in_date: { $lt: checkOut },
          check_out_date: { $gt: checkIn },
        },
      ],
    });

    if (existingBooking) {
      return res.status(400).json({
        message: "Room already booked for selected dates",
      });
    }

    // ======================
    //  CREATE BOOKING
    // ======================
    const newBooking = new Booking({
      room_id: Number(room_id),
      customer_name,
      customer_emailId,
      customer_mobileNo: customer_mobileNo || "N/A",
      check_in_date: checkIn,
      check_out_date: checkOut,
      adults: Number(adults) || 1,
      children: Number(children) || 0,
      amount: Number(amount),
      paymentMethod: paymentMethod || "N/A",
      status: "booked",
    });

    const savedBooking = await newBooking.save();

    // ======================
    // UPDATE ROOM STATUS
    // ======================
    await Room.findOneAndUpdate(
      { room_id: Number(room_id) },
      { status: "booked" }
    );

    console.log("✅ Booking Created:", savedBooking._id);

    res.status(201).json({
      message: "Booking successful",
      booking: savedBooking,
    });

  } catch (err) {
    console.error("❌ Booking Error:", err);
    res.status(500).json({
      message: "Booking failed",
      error: err.message,
    });
  }
});


// ======================
//  2. GET ALL BOOKINGS
// ======================
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Error fetching bookings" });
  }
});


// ======================
//  3. GET SINGLE BOOKING
// ======================
router.get("/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.status(200).json(booking);
  } catch (err) {
    res.status(500).json({ message: "Error fetching booking" });
  }
});


// ======================
//  4. EXTEND STAY
// ======================
router.patch("/extend/:id", async (req, res) => {
  try {
    const { newCheckOutDate } = req.body;

    if (!newCheckOutDate) {
      return res.status(400).json({ message: "New checkout date required" });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const newDate = new Date(newCheckOutDate);

    if (newDate <= booking.check_in_date) {
      return res.status(400).json({ message: "Invalid checkout date" });
    }

    booking.check_out_date = newDate;
    await booking.save();

    res.status(200).json({
      message: "Stay extended successfully",
      booking,
    });

  } catch (err) {
    res.status(500).json({ message: "Error extending stay" });
  }
});


// ======================
// 5. DELETE BOOKING (IMPORTANT FIX)
// ======================
router.delete("/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    //  MAKE ROOM AVAILABLE AGAIN
    await Room.findOneAndUpdate(
      { room_id: booking.room_id },
      { status: "available" }
    );

    await Booking.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Booking deleted successfully",
    });

  } catch (err) {
    res.status(500).json({ message: "Error deleting booking" });
  }
});

export default router;