import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {
  const mongoURI = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!mongoURI) {
    throw new Error("MONGO_URI is missing in .env");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(mongoURI);
  console.log("MongoDB connected successfully");
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();
  console.log("MongoDB disconnected");
};
