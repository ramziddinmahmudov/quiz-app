// app/api/quizzes/route.ts
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Quiz } from "@/lib/models/Quiz";

export async function GET() {
  await connectToDatabase();
  const quizzes = await Quiz.find().sort({ createdAt: 1 });
  return NextResponse.json(quizzes);
}

export async function POST(req: Request) {
  await connectToDatabase();
  try {
    const { question, options, correctAnswer } = await req.json();
    // basic validation
    if (!question || !options || options.length !== 4 || typeof correctAnswer !== "number") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    const q = await Quiz.create({ question, options, correctAnswer });
    return NextResponse.json(q, { status: 201 });
  } catch (err) {
    console.error("POST /api/quizzes error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
