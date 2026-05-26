import database from "../configs/database.js";


const notification_models = {
   
    createTable: () => {
        const sql = `
            CREATE TABLE IF NOT EXISTS notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                type ENUM('admin', 'user') NOT NULL DEFAULT 'admin',
                recipient VARCHAR(255) NOT NULL DEFAULT 'admin',
                title VARCHAR(255) NOT NULL,
                message TEXT DEFAULT '',
                is_read TINYINT(1) DEFAULT 0,
                link VARCHAR(255) DEFAULT '',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        database.query(sql, (error) => {
            if (error) console.log("Error creating notifications table:", error.message);
            else console.log("Notifications table ready.");
        });
    },

  
    add: (type, recipient, title, message, link) => {
        const sql = "INSERT INTO notifications (type, recipient, title, message, link) VALUES (?,?,?,?,?)";
        return new Promise((resolve, reject) => {
            database.query(sql, [type, recipient, title, message || "", link || ""], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

   
    getByRecipient: (recipient, limit = 20) => {
        const sql = "SELECT * FROM notifications WHERE recipient = ? ORDER BY created_at DESC LIMIT ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [recipient, limit], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    
    getAdminNotifications: (limit = 20) => {
        const sql = "SELECT * FROM notifications WHERE type = 'admin' ORDER BY created_at DESC LIMIT ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [limit], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

  
    getUnreadCount: (type, recipient) => {
        const sql = type === "admin"
            ? "SELECT COUNT(*) as count FROM notifications WHERE type = 'admin' AND is_read = 0"
            : "SELECT COUNT(*) as count FROM notifications WHERE recipient = ? AND is_read = 0";
        const params = type === "admin" ? [] : [recipient];
        return new Promise((resolve, reject) => {
            database.query(sql, params, (error, result) => {
                if (error) reject(error);
                else resolve(result[0]?.count || 0);
            });
        });
    },

   
    markAsRead: (id) => {
        const sql = "UPDATE notifications SET is_read = 1 WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

   
    markAllRead: (type, recipient) => {
        const sql = type === "admin"
            ? "UPDATE notifications SET is_read = 1 WHERE type = 'admin'"
            : "UPDATE notifications SET is_read = 1 WHERE recipient = ?";
        const params = type === "admin" ? [] : [recipient];
        return new Promise((resolve, reject) => {
            database.query(sql, params, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

   
    remove: (id) => {
        const sql = "DELETE FROM notifications WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    }
};

export default notification_models;
