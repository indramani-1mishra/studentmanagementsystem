const mysql = require('mysql2/promise');
const fs = require('fs');

const logFile = 'setup-v2-results.txt';
function log(msg) {
  console.log(msg);
  fs.appendFileSync(logFile, msg + '\r\n');
}

async function setupDatabase() {
  if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
  log("--- SETUP V2 START ---");
  try {
    log("Connecting to MySQL...");
    const connection = await mysql.createConnection({
      host: "localhost",
      user: "student_user",
      password: "newpassword123",
    });

    log("Initial connection successful.");
    await connection.query("CREATE DATABASE IF NOT EXISTS student_management_system");
    await connection.query("USE student_management_system");

    log("Users table check...");
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          role ENUM('admin', 'teacher') NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Ensure 'username' exists if table was created with 'name'
    try {
      await connection.query("ALTER TABLE users CHANGE COLUMN name username VARCHAR(255) UNIQUE NOT NULL");
      log("Renamed 'name' to 'username' in users table.");
    } catch (err) {
      log("Users column check (name -> username): " + err.message);
    }

    log("Students table check...");
    await connection.query(`
      CREATE TABLE IF NOT EXISTS students (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          phone VARCHAR(20),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    try {
      await connection.query("ALTER TABLE students ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
      log("Added created_at to students.");
    } catch (e) {}

    log("Marks table check...");
    await connection.query(`
      CREATE TABLE IF NOT EXISTS marks (
          id INT AUTO_INCREMENT PRIMARY KEY,
          student_id INT NOT NULL,
          subject VARCHAR(100) NOT NULL,
          score INT NOT NULL,
          teacher_id INT NOT NULL,
          added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
          FOREIGN KEY (teacher_id) REFERENCES users(id)
      )
    `);

    log("Ensuring added_at column exists in marks table...");
    try {
      await connection.query("ALTER TABLE marks ADD COLUMN added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
      log("Added added_at column successfully.");
    } catch (err) {
      if (err.code === 'ER_DUP_COLUMNNAME') {
        log("added_at column already exists.");
      } else {
        log("Error adding column to marks: " + err.message);
      }
    }

    log("Ensuring score column exists in marks table...");
    try {
      // First try to rename marks to score if it exists
      await connection.query("ALTER TABLE marks CHANGE COLUMN marks score INT NOT NULL");
      log("Renamed 'marks' to 'score' in marks table.");
    } catch (err) {
      // If marks column doesn't exist, try adding score if it's missing
      try {
        await connection.query("ALTER TABLE marks ADD COLUMN score INT NOT NULL AFTER subject");
        log("Added 'score' column to marks table.");
      } catch (addErr) {
        if (addErr.code === 'ER_DUP_COLUMNNAME') {
          log("'score' column already exists.");
        } else {
          log("Error ensuring 'score' column: " + addErr.message);
        }
      }
    }

    log("Seeding data...");
    await connection.query("INSERT IGNORE INTO users (id, username, password, role) VALUES (1, 'admin', 'password123', 'admin'), (2, 'teacher', 'password123', 'teacher')");
    
    log("Seeding sample student...");
    await connection.query("INSERT IGNORE INTO students (id, name, email, phone) VALUES (1, 'John Doe', 'john@example.com', '1234567890')");

    log("--- SETUP V2 COMPLETED SUCCESSFULLY ---");
    await connection.end();
  } catch (err) {
    log("!!! SETUP V2 FAILED: " + err.message);
  }
}

setupDatabase();
