import { NextResponse } from "next/server"
import mongoose from "mongoose"
import { connectToDatabase } from "@/lib/mongodb"
import { Quiz } from "@/lib/models/Quiz"

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectToDatabase()

    console.log("🆔 Deleting quiz with ID:", params.id)

    // ObjectId formatini tekshirish
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      console.log("❌ Invalid ID format:", params.id)
      return NextResponse.json({ error: "Invalid quiz ID" }, { status: 400 })
    }

    const deletedQuiz = await Quiz.findByIdAndDelete(params.id)

    if (!deletedQuiz) {
      console.log("⚠️ Quiz not found in DB")
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 })
    }

    console.log("✅ Quiz deleted successfully")
    return NextResponse.json({ message: "Quiz deleted successfully" })
  } catch (error) {
    console.error("🔥 Error deleting quiz:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
