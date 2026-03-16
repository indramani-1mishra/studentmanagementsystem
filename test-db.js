
const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    const db = await mysql.createPool({
      host: "localhost",
      user: "student_user",
      password: "newpassword123",
      database: "student_management_system",
    });

    console.log("Connecting to database...");
    const [rows] = await db.execute("SELECT 1 + 1 AS solution");
    console.log("Connection successful. Solution:", rows[0].solution);

    const [tables] = await db.execute("SHOW TABLES LIKE 'students'");
    if (tables.length > 0) {
      console.log("Table 'students' exists.");
      const [students] = await db.execute("SELECT * FROM students");
      console.log("Students found:", students.length);
      console.log("Raw students data:", JSON.stringify(students));
    } else {
      console.log("Table 'students' DOES NOT exist.");
    }

    await db.end();
  } catch (err) {
    console.error("Database connection failed:", err.message);
  }
}

testConnection();
