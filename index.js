import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";

// ✅ Route Imports
import authRoutes, { ensureAdminExist } from "./routes/authRoute.js";
import bookingRoutes from "./routes/bookingRoute.js";
import customerRoutes from "./routes/customerRoute.js";
import diningRoutes from "./routes/diningRoute.js";
import contactRoute from "./routes/contactRoute.js";
import adminRoutes from "./routes/adminRoute.js";
import roomRoutes from "./routes/roomRoute.js";

//  Model Import
import Room from "./models/Room.js";

dotenv.config();
const app = express();

// ======================
//  MIDDLEWARE
// ======================
app.use(cors());
app.use(express.json());

// ======================
// ROUTES (FIXED )
// ======================
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/dining", diningRoutes);
app.use("/api/contact", contactRoute);
app.use("/api/rooms", roomRoutes); 

// ======================
// TEST ROUTE
// ======================
app.get("/", (req, res) => {
  res.send("API is running...");
});

// ======================
//  SEED ROOMS
// ======================
const seedRoomsIfEmpty = async () => {
  try {
    const count = await Room.countDocuments();

    if (count === 0) {
      const categories = [
        { name: "normal", prefix: 100, price: 2000, max: 2 },
        { name: "deluxe", prefix: 200, price: 4500, max: 3 },
        { name: "suite", prefix: 300, price: 8000, max: 5 },
      ];

      const rooms = categories.flatMap(({ name, prefix, price, max }) =>
        Array.from({ length: 15 }, (_, i) => ({
          room_id: prefix + i + 1,
          roomNumber: prefix + i + 1,
          title: `${name.charAt(0).toUpperCase() + name.slice(1)} Room ${prefix + i + 1}`,
          description: `A premium ${name} room with Wi-Fi & luxury service.`,
          maxPeople: max,
          category: name,
          price: price,
          status: "available",
          image:
            "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=500",
        }))
      );

      await Room.insertMany(rooms);
      console.log("✅ Rooms Seeded");
    }
  } catch (err) {
    console.error("Seed error:", err);
  }
};

// ======================
// START SERVER
// ======================
const startServer = async () => {
  try {
    await connectDB();
    await ensureAdminExist();
    await seedRoomsIfEmpty();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () =>
      console.log(`🚀 Server running on http://localhost:${PORT}`)
    );
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

startServer();