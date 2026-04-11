import express from "express";
import Booking from "../models/Booking.js";
import Room from "../models/Room.js";

const router = express.Router();

// 1. GET ROOM DETAILS BY ID
// URL: http://localhost:5000/api/bookings/details/
router.get("/details/:id", async (req, res) => {
  try {
    const room = await Room.findOne({ room_id: Number(req.params.id) });
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ 2. CREATE BOOKING (Confirm & Pay Button)
router.post("/", async (req, res) => {
  try {
    const {
      room_id,
      customer_name,
      customer_emailId,
      check_in_date,
      check_out_date,
      amount,
      paymentMethod,
    } = req.body;

    // Validation
    if (!room_id || !customer_name || !check_in_date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Check if room exists
    const existingRoom = await Room.findOne({ room_id: Number(room_id) });

    if (!existingRoom) {
      return res.status(404).json({ message: `Room ${room_id} not found` });
    }

    // Check if room is already booked
    if (existingRoom.status.toLowerCase() === "booked") {
      return res.status(400).json({ message: "Room already booked" });
    }

    // Create new booking
    const newBooking = new Booking({
      room_id: Number(room_id),
      customer_name,
      customer_emailId,
      check_in_date,
      check_out_date,
      amount,
      paymentMethod,
      status: "booked"
    });

    const savedBooking = await newBooking.save();

    // Update room status to 'booked'
    await Room.findOneAndUpdate(
      { room_id: Number(room_id) }, 
      { status: "booked" }
    );

    res.status(201).json({ message: "Booking Successful", data: savedBooking });

  } catch (err) {
    console.error("❌ BOOKING ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});

// ✅ 3. GET ALL BOOKINGS
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ 4. DELETE BOOKING
router.delete("/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    await Room.findOneAndUpdate(
      { room_id: booking.room_id }, 
      { status: "available" }
    );

    await booking.deleteOne();
    res.json({ message: "Booking deleted & room is now available" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;