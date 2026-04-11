import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      family: 4 
    });
    console.log("MongoDB connected successfully to Royelle");
  } catch (error) {
    console.error("DB connection error:", error.message);
    process.exit(1);
  }
};