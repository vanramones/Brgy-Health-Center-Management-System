import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

const DB_NAME = process.env.DATABASE || "bhcms";

// First create a temporary connection to ensure the database exists
const initConn = mysql.createConnection({
    host: process.env.HOST || "localhost",
    user: process.env.USER || "root",
    password: process.env.PASSWORD || "",
    port: process.env.PORT || 3306,
});

initConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``, (err) => {
    if (err) console.log("Could not create database:", err.message);
    initConn.end();
});

const database = mysql.createConnection({
    host: process.env.HOST || "localhost",
    user: process.env.USER || "root",
    password: process.env.PASSWORD || "",
    port: process.env.PORT || 3306,
    database: DB_NAME
});

database.connect((error) => {
    if (error) {
        console.log(`Database Connection Error: ${error}`);
        return;
    }

    console.log(`Database Connected to '${DB_NAME}'. ThreadID: ${database.threadId}`);
});

export default database;