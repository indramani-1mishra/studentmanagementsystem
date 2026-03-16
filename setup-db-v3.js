const mysql = require('mysql2/promise');
const fs = require('fs');

async function forceSetup() {
  const log = (msg) => {
    console.log(msg);
    fs.appendFileSync('force-setup-log.txt', msg + '\n');
  };

  if (fs.existsSync('force-setup-log.txt')) fs.unlinkSync('force-setup-log.txt');
  log("Starting Force Setup...");

  try {
    const connection = await mysql.createConnection({
      host: "localhost",
      user: "student_user",
      password: "newpassword123",
      database: "student_management_system"
    });

    log("Connected to student_management_system.");

    log("Dropping marks table...");
    await connection.query("DROP TABLE IF EXISTS marks");

    log("Recreating marks table...");
    await connection.query(`
      CREATE TABLE marks (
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
    log("Marks table recreated with 'score' column.");

    log("Checking columns in marks table...");
    const [columns] = await connection.query("DESCRIBE marks");
    columns.forEach(c => log(`Column: ${c.Field}`));

    await connection.end();
    log("Force setup completed.");
  } catch (err) {
    log("Setup Error: " + err.message);
  }
}

forceSetup();
