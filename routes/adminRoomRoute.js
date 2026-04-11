import express from "express";
import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import { authMiddleware, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// ==========================================
// 1. GET ROOM DETAILS (Fixes your "Loading..." error)
// URL: /api/bookings/details/:roomId
// ==========================================
router.get("/details/:roomId", async (req, res) => {
  try {
    const { roomId } = req.params;
    const roomIdNum = Number(roomId);

    // Check if room exists
    const room = await Room.findOne({ 
      $or: [{ roomNumber: roomIdNum }, { room_id: roomIdNum }] 
    });

    if (!room) {
      return res.status(404).json({ message: "Room not found in database" });
    }

    res.status(200).json(room);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching details" });
  }
});

// ==========================================
// ✅ 2. GET ROOM + ACTIVE BOOKING (Admin Dashboard)
// ==========================================
router.get("/status/:roomId", authMiddleware, adminOnly, async (req, res) => {
  try {
    const roomIdNum = Number(req.params.roomId);
    
    const room = await Room.findOne({ 
      $or: [{ roomNumber: roomIdNum }, { room_id: roomIdNum }] 
    });

    if (!room) return res.status(404).json({ message: "Room not found" });

    // Active booking for this room (not checked out)
    const booking = await Booking.findOne({
      room_id: roomIdNum,
      status: { $ne: "checked_out" },
    });

    res.status(200).json({ room, booking });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ==========================================
// ✅ 3. CREATE NEW BOOKING (From Payment Page)
// ==========================================
router.post("/", async (req, res) => {
  try {
    const { room_id, customer_name, customer_emailId, check_in_date, check_out_date, amount, paymentMethod } = req.body;

    // Validation
    const room = await Room.findOne({ 
      $or: [{ roomNumber: Number(room_id) }, { room_id: Number(room_id) }] 
    });

    if (room && (room.status === "booked" || room.status === "Booked")) {
      return res.status(400).json({ message: "Room is already booked!" });
    }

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

    await newBooking.save();

    // Update room status to 'booked'
    await Room.findOneAndUpdate(
      { $or: [{ roomNumber: Number(room_id) }, { room_id: Number(room_id) }] },
      { status: "booked" }
    );

    res.status(201).json({ message: "Booking Success", data: newBooking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==========================================
// ✅ 4. CHECKOUT (Fixes 101/102 Still Booked Issue)
// ==========================================
router.put("/:roomId/checkout", authMiddleware, adminOnly, async (req, res) => {
  try {
    const roomIdNum = Number(req.params.roomId);

    // Active 
    const booking = await Booking.findOneAndUpdate(
      { room_id: roomIdNum, status: { $ne: "checked_out" } },
      { status: "checked_out" },
      { new: true }
    );

    // Update room status to 'available'
    const room = await Room.findOneAndUpdate(
      { $or: [{ roomNumber: roomIdNum }, { room_id: roomIdNum }] },
      { status: "available" },
      { new: true }
    );

    res.json({ success: true, message: "Checked out successfully", room });
  } catch (err) {
    res.status(500).json({ message: "Checkout failed" });
  }
});

export default router;