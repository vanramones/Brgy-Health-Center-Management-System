import database from "../configs/database.js";
import bcrypt from "bcrypt";

const admin_models = {
    createTable: () => {
        const sql = `
            CREATE TABLE IF NOT EXISTS admins (
                id INT AUTO_INCREMENT PRIMARY KEY,
                fullname VARCHAR(255) NOT NULL,
                username VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                role ENUM('Super Admin', 'Admin', 'Staff') DEFAULT 'Admin',
                status ENUM('Active', 'Inactive') DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `;
        database.query(sql, (error) => {
            if (error) {
                console.log("Error creating admins table:", error.message);
                return;
            }
            console.log("Admins table ready.");

            // Seed default Super Admin if table is empty
            const checkSql = "SELECT COUNT(*) as count FROM admins";
            database.query(checkSql, async (err, rows) => {
                if (err) return;
                if (rows[0].count === 0) {
                    try {
                        const hashedPassword = await bcrypt.hash("admin123", 10);
                        const seedSql = "INSERT INTO admins (fullname, username, password, role, status) VALUES (?, ?, ?, ?, ?)";
                        database.query(seedSql, ["System Administrator", "admin", hashedPassword, "Super Admin", "Active"], (seedErr) => {
                            if (seedErr) console.log("Error seeding default admin:", seedErr.message);
                            else console.log("Default Super Admin seeded (username: admin, password: admin123).");
                        });
                    } catch (hashErr) {
                        console.log("Error hashing default admin password:", hashErr.message);
                    }
                }
            });
        });
    },

    login: async (username) => {
        const sql = "SELECT * FROM admins WHERE username = ? AND status = 'Active'";
        return new Promise((resolve, reject) => {
            database.query(sql, [username], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    getAll: async () => {
        const sql = "SELECT id, fullname, username, role, status, created_at, updated_at FROM admins ORDER BY created_at DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    getById: async (id) => {
        const sql = "SELECT id, fullname, username, role, status, created_at, updated_at FROM admins WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    add: async (fullname, username, password, role) => {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = "INSERT INTO admins (fullname, username, password, role) VALUES (?, ?, ?, ?)";
        return new Promise((resolve, reject) => {
            database.query(sql, [fullname, username, hashedPassword, role || "Admin"], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    update: async (id, fullname, username, role, status) => {
        const sql = "UPDATE admins SET fullname = ?, username = ?, role = ?, status = ? WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [fullname, username, role, status, id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    updatePassword: async (id, password) => {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = "UPDATE admins SET password = ? WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [hashedPassword, id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    delete: async (id) => {
        const sql = "DELETE FROM admins WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    usernameExists: async (username, excludeId = null) => {
        const sql = excludeId
            ? "SELECT id FROM admins WHERE username = ? AND id != ?"
            : "SELECT id FROM admins WHERE username = ?";
        const params = excludeId ? [username, excludeId] : [username];
        return new Promise((resolve, reject) => {
            database.query(sql, params, (error, result) => {
                if (error) reject(error);
                else resolve(result.length > 0);
            });
        });
    },

    getStats: async () => {
        const sql = `
            SELECT
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active,
                SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END) as inactive,
                SUM(CASE WHEN role = 'Super Admin' THEN 1 ELSE 0 END) as superAdmins,
                SUM(CASE WHEN role = 'Admin' THEN 1 ELSE 0 END) as admins,
                SUM(CASE WHEN role = 'Staff' THEN 1 ELSE 0 END) as staff
            FROM admins
        `;
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    }
};

export default admin_models;
