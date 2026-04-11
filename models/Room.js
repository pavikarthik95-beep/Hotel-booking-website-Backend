import mongoose from "mongoose";

const RoomSchema = new mongoose.Schema({
  title: { type: String, required: true },

  room_id: { type: Number, required: true, unique: true },

  price: { type: Number, required: true },
  maxPeople: { type: Number, required: true },
  description: { type: String, required: true },

  status: {
    type: String,
    enum: ["available", "booked"],
    default: "available",
  },

  category: String,
  image: String,
}, { timestamps: true });

export default mongoose.model("Room", RoomSchema);