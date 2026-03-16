
const mysql = require('mysql2/promise');
const fs = require('fs');

async function inspectSchema() {
  const logFile = 'schema-inspection.txt';
  if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
  
  function log(msg) {
    fs.appendFileSync(logFile, msg + '\n');
  }

  try {
    const db = await mysql.createConnection({
      host: "localhost",
      user: "student_user",
      password: "newpassword123",
      database: "student_management_system",
    });

    const [tables] = await db.query("SHOW TABLES");
    log("Tables in database:");
    for (let t of tables) {
      const tableName = Object.values(t)[0];
      log(`\nTable: ${tableName}`);
      const [columns] = await db.query(`DESCRIBE ${tableName}`);
      log("Columns:");
      columns.forEach(c => {
        log(`- ${c.Field} (${c.Type})`);
      });
    }

    await db.end();
  } catch (err) {
    log("Inspection failed: " + err.message);
  }
}

inspectSchema();
