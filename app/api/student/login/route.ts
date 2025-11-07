import { connectToDatabase } from "@/lib/mongodb"
import { Student } from "@/lib/models/Student";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();
    
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET environment variable is not set");
      return Response.json({ error: "Server configuration error" }, { status: 500 });
    }

    await connectToDatabase();

    const student = await Student.findOne({ username });

    if (!student || student.password !== password) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = jwt.sign(
      { id: String(student._id), username: student.username, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return Response.json({ token });
  } catch (error) {
    console.error("Student login error:", error);
    const errorMessage = error instanceof Error ? error.message : "Server error";
    return Response.json({ error: errorMessage }, { status: 500 });
  }
}

