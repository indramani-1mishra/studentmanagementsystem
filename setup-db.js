const mysql = require('mysql2/promise');
const fs = require('fs');

const logFile = 'setup-results.txt';
function log(msg) {
  console.log(msg);
  fs.appendFileSync(logFile, msg + '\n');
}

async function setupDatabase() {
  if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
  try {
    log("Connecting to MySQL...");
    const connection = await mysql.createConnection({
      host: "localhost",
      user: "student_user",
      password: "newpassword123",
    });

    log("Creating database if not exists...");
    await connection.query("CREATE DATABASE IF NOT EXISTS student_management_system");
    await connection.query("USE student_management_system");

    log("Updating table schemas...");
    
    // Standardize Users table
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
      log("Users table column check: " + err.message);
    }

    // Students table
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
      log("Ensured created_at in students.");
    } catch (e) {}

    // Marks table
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

    try {
      await connection.query("ALTER TABLE marks ADD COLUMN added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
      log("Ensured added_at in marks.");
    } catch (e) {}

    log("Seeding initial data...");
    // Clear existing to avoid duplicate conflicts if needed, or just use INSERT IGNORE
    await connection.query("INSERT IGNORE INTO users (id, username, password, role) VALUES (1, 'admin', 'password123', 'admin'), (2, 'teacher', 'password123', 'teacher')");
    
    log("Database setup completed successfully!");
    await connection.end();
  } catch (err) {
    log("Setup failed: " + err.message);
  }
}

setupDatabase();
