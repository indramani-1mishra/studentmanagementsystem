import { NextResponse } from "next/server";
import db from "@/config/connectdb";
import { z } from "zod";

const marksSchema = z.object({
  student_id: z.number(),
  subject: z.string().min(1, "Subject is required"),
  score: z.number().min(0).max(100, "Score must be between 0 and 100"),
  teacher_id: z.number().optional().default(1), // Default to seed teacher for now
});

export async function GET(req) {
  try {
    console.log("GET /api/marks: Starting query...");
    
    // Self-healing: Ensure 'score' column exists
    try {
      await db.execute("ALTER TABLE marks ADD COLUMN score INT NOT NULL AFTER subject");
      console.log("SELF-HEAL: Added 'score' column to marks table.");
    } catch (e) {
      if (e.code !== 'ER_DUP_COLUMNNAME') {
        console.warn("SELF-HEAL WARNING: Could not add/verify 'score' column:", e.message);
      }
    }

    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");
    
    let query = `
      SELECT m.*, s.name as student_name 
      FROM marks m 
      JOIN students s ON m.student_id = s.id
    `;
    const params = [];

    if (studentId) {
      query += " WHERE m.student_id = ?";
      params.push(studentId);
    }

    query += " ORDER BY m.added_at DESC";
    
    const [rows] = await db.execute(query, params);
    console.log("GET /api/marks: Rows fetched:", rows);
    return NextResponse.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error("GET /api/marks error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const [body, setBody] = [await req.json(), null];
    console.log("POST /api/marks: Request body:", body);
    const validatedData = marksSchema.parse(body);
    
    // Check if teacher exists
    const [teachers] = await db.execute("SELECT id FROM users WHERE role = 'teacher' LIMIT 1");
    let teacherId = validatedData.teacher_id;
    
    if (teachers.length > 0 && !teacherId) {
      teacherId = teachers[0].id;
    } else if (teachers.length === 0) {
      // Create a default teacher if none exist to satisfy foreign key
      console.log("No teacher found, creating default...");
      const [insertRes] = await db.execute("INSERT IGNORE INTO users (username, password, role) VALUES ('teacher', 'password123', 'teacher')");
      teacherId = insertRes.insertId || 1;
    }

    console.log("POST /api/marks: Using teacher_id", teacherId);
    
    const [result] = await db.execute(
      "INSERT INTO marks (student_id, subject, score, teacher_id) VALUES (?, ?, ?, ?)",
      [validatedData.student_id, validatedData.subject, validatedData.score, teacherId]
    );
    
    console.log("POST /api/marks: Result:", result);
    return NextResponse.json({ id: result.insertId, message: "Marks added successfully" });
  } catch (error) {
    console.error("POST /api/marks error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
