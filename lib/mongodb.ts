import mongoose from "mongoose"

let isConnected = false

export async function connectToDatabase() {
  if (isConnected) return
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set")
  }
  try {
    await mongoose.connect(uri)
    isConnected = true
    console.log("✅ MongoDB connected")
  } catch (err) {
    console.error("❌ MongoDB connection error:", err)
    isConnected = false
    throw err
  }
}
