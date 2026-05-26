import database from "../configs/database.js";

const session_models = {

    createTable: () => {
        const sql = `
            CREATE TABLE IF NOT EXISTS active_sessions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                email VARCHAR(255) NOT NULL UNIQUE,
                name VARCHAR(255) NOT NULL,
                last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `;
        database.query(sql, (error) => {
            if (error) console.log("Error creating active_sessions table:", error.message);
            else console.log("Active sessions table ready.");
        });
    },

    heartbeat: (email, name) => {
        const sql = `
            INSERT INTO active_sessions (email, name, last_active)
            VALUES (?, ?, NOW())
            ON DUPLICATE KEY UPDATE name = VALUES(name), last_active = NOW()
        `;
        return new Promise((resolve, reject) => {
            database.query(sql, [email, name], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    logout: (email) => {
        const sql = "DELETE FROM active_sessions WHERE email = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [email], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    getOnline: () => {
        const sql = "SELECT email, name, last_active FROM active_sessions WHERE last_active >= NOW() - INTERVAL 60 SECOND ORDER BY last_active DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    cleanup: () => {
        const sql = "DELETE FROM active_sessions WHERE last_active < NOW() - INTERVAL 60 SECOND";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    }
};

export default session_models;
