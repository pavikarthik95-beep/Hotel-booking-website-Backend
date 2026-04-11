import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  room_id: { type: Number, required: true },
  customer_name: { type: String, required: true },
  customer_emailId: { type: String, required: true },
  customer_mobileNo: { type: String, default: "N/A" },
  check_in_date: { type: String, required: true },
  check_out_date: { type: String, required: true },
  adults: { type: Number, default: 1 },
  children: { type: Number, default: 0 },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, default: "UPI" },
  status: { type: String, default: "booked" }
}, { timestamps: true });

export default mongoose.model("Booking", bookingSchema);