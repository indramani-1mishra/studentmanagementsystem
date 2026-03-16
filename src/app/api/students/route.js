import { NextResponse } from "next/server";
import db from "@/config/connectdb";
import { z } from "zod";

const studentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
});

export async function GET() {
  try {
    console.log("GET /api/students: Starting database query...");
    const [rows] = await db.execute("SELECT * FROM students ORDER BY created_at DESC");
    console.log("GET /api/students: Rows fetched:", rows);
    
    if (!rows) {
      console.warn("GET /api/students: Rows is null or undefined");
      return NextResponse.json({ error: "No data returned from database", debug: "rows_is_null" }, { status: 500 });
    }

    const students = Array.isArray(rows) ? rows : [rows]; // Minimal array-like support
    return NextResponse.json(students);
  } catch (error) {
    console.error("GET /api/students: Exception caught:", error);
    return NextResponse.json({ 
      error: error.message || "Unknown database error",
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const validatedData = studentSchema.parse(body);
    
    const [result] = await db.execute(
      "INSERT INTO students (name, email, phone) VALUES (?, ?, ?)",
      [validatedData.name, validatedData.email, validatedData.phone]
    );
    
    return NextResponse.json({ id: result.insertId, message: "Student added successfully" });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, ...data } = body;
    const validatedData = studentSchema.parse(data);

    await db.execute(
      "UPDATE students SET name = ?, email = ?, phone = ? WHERE id = ?",
      [validatedData.name, validatedData.email, validatedData.phone, id]
    );

    return NextResponse.json({ message: "Student updated successfully" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    await db.execute("DELETE FROM students WHERE id = ?", [id]);
    return NextResponse.json({ message: "Student deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
