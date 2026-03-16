
const mysql = require('mysql2/promise');
const fs = require('fs');

async function fix() {
    const logFile = 'FINAL_FIX_RESULTS.txt';
    const log = (msg) => {
        console.log(msg);
        fs.appendFileSync(logFile, msg + '\n');
    };

    if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
    log("--- FINAL FIX START ---");

    try {
        const db = await mysql.createConnection({
            host: "localhost",
            user: "student_user",
            password: "newpassword123",
            database: "student_management_system"
        });

        // Check columns first
        const [columns] = await db.query("DESCRIBE marks");
        log("Initial columns in marks table:");
        columns.forEach(c => log(`- ${c.Field}`));

        const hasScore = columns.some(c => c.Field === 'score');
        const hasMarks = columns.some(c => c.Field === 'marks');

        if (!hasScore) {
            if (hasMarks) {
                log("Found 'marks' column, renaming to 'score'...");
                await db.query("ALTER TABLE marks CHANGE COLUMN marks score INT NOT NULL");
                log("Rename successful.");
            } else {
                log("Adding 'score' column...");
                await db.query("ALTER TABLE marks ADD COLUMN score INT NOT NULL AFTER subject");
                log("Add successful.");
            }
        } else {
            log("'score' column already exists.");
        }

        log("Verifying final columns:");
        const [finalColumns] = await db.query("DESCRIBE marks");
        finalColumns.forEach(c => log(`- ${c.Field}`));

        await db.end();
        log("--- FINAL FIX COMPLETED ---");
    } catch (err) {
        log("ERROR: " + err.message);
    }
}

fix();
