const mysql = require('mysql2/promise');
const fs = require('fs');

async function forceSetup() {
    const logFile = 'force-setup-v4.log';
    const log = (msg) => {
        console.log(msg);
        fs.appendFileSync(logFile, msg + '\n');
    };

    if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
    log("--- FORCE SETUP V4 START ---");

    try {
        log("Testing connection to MySQL...");
        const connection = await mysql.createConnection({
            host: "localhost",
            user: "student_user",
            password: "newpassword123",
            database: "student_management_system"
        });
        log("Connected successfully.");

        log("Dropping marks table if it exists to ensure fresh start...");
        await connection.query("DROP TABLE IF EXISTS marks");

        log("Creating marks table with 'score' column...");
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
        log("Marks table created successfully.");

        log("Verifying columns in marks table:");
        const [rows] = await connection.query("DESCRIBE marks");
        rows.forEach(row => {
            log(`- ${row.Field}: ${row.Type}`);
        });

        await connection.end();
        log("--- FORCE SETUP V4 COMPLETED ---");
    } catch (err) {
        log("!!! SETUP FAILED: " + err.message);
        if (err.stack) log(err.stack);
    }
}

forceSetup();
