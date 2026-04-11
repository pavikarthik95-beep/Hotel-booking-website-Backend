const mongoose = require("mongoose");
const Room = require("./models/Room");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("Emptying database...");
    await Room.deleteMany({}); 

    // Define category-specific metadata for the dashboard
    const categories = [
      { name: "luxury", prefix: 100, price: 50, maxPeople: 2 },
      { name: "deluxe", prefix: 200, price: 100, maxPeople: 3 },
      { name: "suite", prefix: 300, price: 250, maxPeople: 6 },
    ];

    // Generate 15 rooms per category for a total of 45
    const rooms = categories.flatMap(({ name, prefix, price, maxPeople }) =>
      Array.from({ length: 15 }, (_, i) => {
        const roomNumber = prefix + i + 1;
        return {
          room_id: String(roomNumber),
          title: `${name.charAt(0).toUpperCase() + name.slice(1)} Room ${roomNumber}`,
          description: `High-quality ${name} accommodation with premium service and modern facilities.`,
          maxPeople: maxPeople,
          category: name,
          price: price,
          status: "available",
          // Adding a placeholder image helps the Admin Dashboard UI look "proper"
          image: `https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=500`, 
        };
      })
    );

    await Room.insertMany(rooms);

    console.log("Success: 45 Rooms created!");
    console.log("   - 15 Luxury (101-115)");
    console.log("   - 15 Deluxe (201-215)");
    console.log("   - 15 Suite  (301-315)");
    
    mongoose.connection.close();
  })
  .catch((err) => {
    console.error("❌ Seed Error:", err.message);
    process.exit(1);
  });