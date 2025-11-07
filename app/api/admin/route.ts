import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Admin } from "@/lib/models/Admin";

export async function POST(req: Request) {
  await connectToDatabase();
  try {
    const { username, password } = await req.json();
    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 });
    }
    const exists = await Admin.findOne({ username });
    if (exists) {
      return NextResponse.json({ error: "Username already exists" }, { status: 400 });
    }
    const admin = await Admin.create({ username, password });
    return NextResponse.json({ message: "Admin created successfully", username: admin.username }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

