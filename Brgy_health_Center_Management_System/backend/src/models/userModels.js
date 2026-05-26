import database from "../configs/database.js";
import bcrypt from "bcrypt";

const user_models = {
   
    createTable: () => {
        const sql = `
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                fullname VARCHAR(255) NOT NULL,
                username VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        database.query(sql, (error) => {
            if (error) console.log("Error creating users table:", error.message);
            else console.log("Users table ready.");
        });
    },

   
    addUser: async (fullname, username, password) => {
        const hashedPassword = await bcrypt.hash(password, 10);
        const addUserQuery = "INSERT INTO users (fullname, username, password) VALUES (?,?,?)";

        return new Promise((resolve, reject) => {
            database.query(addUserQuery, [fullname, username, hashedPassword], (error, result) => {
                if (error) reject(error);
                else resolve(result); 
            });
        });
    },

   
    getUser: async () => {
        const getUserQuery = "SELECT * FROM users";
        return new Promise((resolve, reject) => {
            database.query(getUserQuery, (error, result) => {
                if (error) reject(error);
                else resolve (result); 
            });
        });
    },

    
    editUser: async (fullname, username, password, id) => {
        const hashedPassword = await bcrypt.hash(password, 10);
        const editQuery = "UPDATE users SET fullname = ?, username = ?, password = ? WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(editQuery, [fullname, username, hashedPassword, id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    editUserInfo: async (fullname, username, id) => {
        const editQuery = "UPDATE users SET fullname = ?, username = ? WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(editQuery, [fullname, username, id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    
    getByUsername: async (username) => {
        const sql = "SELECT * FROM users WHERE username = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [username], (error, result) => {
                if (error) reject(error);
                else resolve(result[0] || null);
            });
        });
    },

    changePassword: async (username, newPassword) => {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        const sql = "UPDATE users SET password = ? WHERE username = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [hashedPassword, username], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    deleteUser: async (id) => {
        const deleteQuery = "DELETE FROM users WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(deleteQuery, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    }
};

export default user_models;