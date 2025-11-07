import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Student } from "@/lib/models/Student";

export async function GET() {
  await connectToDatabase();
  const students = await Student.find().sort({ createdAt: -1 });
  return NextResponse.json(students);
}

export async function POST(req: Request) {
  await connectToDatabase();
  try {
    const { name, username, password } = await req.json();
    if (!name || !username || !password) return NextResponse.json({ error: "All fields required" }, { status: 400 });
    const exists = await Student.findOne({ username });
    if (exists) return NextResponse.json({ error: "Username exists" }, { status: 400 });
    const student = await Student.create({ name, username, password });
    return NextResponse.json(student, { status: 201 });
  } catch (err) {
    console.error("POST /api/students error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
