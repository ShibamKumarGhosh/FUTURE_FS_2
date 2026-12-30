
const mysql = require("mysql2");
require("dotenv").config();

// MySQL Database Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306
});

// Connect to MySQL
db.connect((error) => {
    if (error) {
        console.error("MySQL Connection Failed:", error.message);
        return;
    }

    console.log("MySQL Connected Successfully!");
});

// Export Database Connection
module.exports = db;
