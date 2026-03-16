
import mysql from "mysql2/promise";

const db = mysql.createPool({
    host: "localhost",
    user: "student_user",
    password: "newpassword123",
    database: "student_management_system",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default db;