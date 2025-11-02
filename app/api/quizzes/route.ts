import { connectToDatabase } from "@/lib/mongodb"
import { Quiz } from "@/lib/models/Quiz"
import { NextRequest, NextResponse } from "next/server"
import mongoose from "mongoose"

export async function GET() {
  try {
    await connectToDatabase()
    const quizzes = await Quiz.find({}).lean()
    return NextResponse.json(quizzes)
  } catch (error) {
    console.error("[v0] Error fetching quizzes:", error)
    return NextResponse.json(
      { error: "Failed to fetch quizzes" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Connecting to database...")
    await connectToDatabase()
    console.log("[v0] Connected to database")

    const body = await request.json()
    console.log(body)

    const { question, options, correctAnswer: rawCorrectAnswer } = body

    if (typeof question !== "string" || !question.trim()) {
      return NextResponse.json(
        { error: "Question is required and must be a non-empty string" },
        { status: 400 }
      )
    }

    if (!Array.isArray(options) || options.length !== 4) {
      return NextResponse.json(
        { error: "Exactly 4 options are required" },
        { status: 400 }
      )
    }

    const trimmedOptions = options.map((opt: any) =>
      typeof opt === "string" ? opt.trim() : ""
    )

    if (trimmedOptions.some((opt) => opt === "")) {
      return NextResponse.json(
        { error: "All 4 options must be non-empty strings" },
        { status: 400 }
      )
    }

    const correctAnswer = parseInt(String(rawCorrectAnswer), 10)
    if (isNaN(correctAnswer) || correctAnswer < 0 || correctAnswer > 3) {
      return NextResponse.json(
        { error: "correctAnswer must be a number between 0 and 3" },
        { status: 400 }
      )
    }

    console.log("[v0] Creating quiz...")
    const quiz = await Quiz.create({
      question: question.trim(),
      options: trimmedOptions,
      correctAnswer,
    })

    console.log(quiz.toObject())

    return NextResponse.json(quiz.toObject(), { status: 201 })
  } catch (error: any) {
    console.error(error)

    if (error instanceof mongoose.Error.ValidationError) {
      const errors = Object.values(error.errors).map((e: any) => e.message)
      return NextResponse.json(
        { error: "Validation failed", details: errors },
        { status: 400 }
      )
    }

    if (error.code === 11000) {
      return NextResponse.json(
        { error: "Duplicate quiz detected" },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: "Failed to create quiz", details: error.message },
      { status: 500 }
    )
  }
}