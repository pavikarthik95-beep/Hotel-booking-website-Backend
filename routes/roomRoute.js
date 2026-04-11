import express from "express";
import Room from "../models/Room.js";

const router = express.Router();

// ======================
// CREATE ROOM
// ======================
router.post("/", async (req, res) => {
  try {
    const { title, price, maxPeople, description, roomNumber } = req.body;

    if (!title || !price || !maxPeople) {
      return res.status(400).json({
        message: "Title, price, and maxPeople are required",
      });
    }

    //  AUTO GENERATE room_id
    const lastRoom = await Room.findOne().sort({ room_id: -1 });
    const newRoomId = lastRoom ? lastRoom.room_id + 1 : 101;

    const newRoom = new Room({
      room_id: newRoomId,
      title,
      price,
      maxPeople,
      description,
      roomNumber,
      status: "available", 
    });

    const savedRoom = await newRoom.save();
    res.status(201).json(savedRoom);

  } catch (err) {
    console.error("Error creating room:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


// ======================
//  GET ALL ROOMS
// ======================
router.get("/", async (req, res) => {
  try {
    const rooms = await Room.find().sort({ room_id: 1 });
    res.status(200).json(rooms);
  } catch (err) {
    res.status(500).json({ message: "Error fetching rooms" });
  }
});


// ======================
//  GET AVAILABLE ROOMS
// ======================
router.get("/available", async (req, res) => {
  try {
    const rooms = await Room.find({ status: "available" }).sort({ room_id: 1 });
    res.status(200).json(rooms);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


// ======================
//  GET SINGLE ROOM (FIXED)
// ======================
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const room = await Room.findOne({ room_id: id });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.status(200).json(room);

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


// ======================
//  UPDATE ROOM (FIXED)
// ======================
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const updatedRoom = await Room.findOneAndUpdate(
      { room_id: id },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedRoom) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.status(200).json(updatedRoom);

  } catch (err) {
    console.error("Error updating room:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


// ======================
//  DELETE ROOM (FIXED)
// ======================
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const deletedRoom = await Room.findOneAndDelete({ room_id: id });

    if (!deletedRoom) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.status(200).json({ message: "Room deleted successfully" });

  } catch (err) {
    console.error("Error deleting room:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;