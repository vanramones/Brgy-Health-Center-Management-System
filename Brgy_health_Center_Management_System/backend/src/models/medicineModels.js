import database from "../configs/database.js";


const medicine_models = {
  
    createTable: () => {
        const sql = `
            CREATE TABLE IF NOT EXISTS medicines (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                category VARCHAR(100) DEFAULT '',
                quantity INT NOT NULL DEFAULT 0,
                unit VARCHAR(50) DEFAULT 'pcs',
                expiry_date VARCHAR(50) DEFAULT '',
                description TEXT DEFAULT NULL,
                image VARCHAR(500) DEFAULT '',
                status ENUM('Available', 'Low Stock', 'Out of Stock') DEFAULT 'Available',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `;
        database.query(sql, (error) => {
            if (error) console.log("Error creating medicines table:", error.message);
            else console.log("Medicines table ready.");
        });
        // Add image column if missing (for existing tables)
        database.query("ALTER TABLE medicines ADD COLUMN image VARCHAR(500) DEFAULT '' AFTER description", () => {});
    },

    
    add: (name, category, quantity, unit, expiry_date, description, image) => {
        const sql = "INSERT INTO medicines (name, category, quantity, unit, expiry_date, description, image, status) VALUES (?,?,?,?,?,?,?,?)";
        const status = quantity <= 0 ? "Out of Stock" : quantity <= 10 ? "Low Stock" : "Available";
        return new Promise((resolve, reject) => {
            database.query(sql, [name, category || "", quantity, unit || "pcs", expiry_date || "", description || "", image || "", status], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    
    getAll: () => {
        const sql = "SELECT * FROM medicines ORDER BY id DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

   
    getAvailable: () => {
        const sql = "SELECT * FROM medicines WHERE status != 'Out of Stock' ORDER BY name ASC";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

   
    getById: (id) => {
        const sql = "SELECT * FROM medicines WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result[0] || null);
            });
        });
    },

   
    update: (id, name, category, quantity, unit, expiry_date, description, image) => {
        const status = quantity <= 0 ? "Out of Stock" : quantity <= 10 ? "Low Stock" : "Available";
        const sql = image
            ? "UPDATE medicines SET name = ?, category = ?, quantity = ?, unit = ?, expiry_date = ?, description = ?, image = ?, status = ? WHERE id = ?"
            : "UPDATE medicines SET name = ?, category = ?, quantity = ?, unit = ?, expiry_date = ?, description = ?, status = ? WHERE id = ?";
        const params = image
            ? [name, category || "", quantity, unit || "pcs", expiry_date || "", description || "", image, status, id]
            : [name, category || "", quantity, unit || "pcs", expiry_date || "", description || "", status, id];
        return new Promise((resolve, reject) => {
            database.query(sql, params, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    
    remove: (id) => {
        const sql = "DELETE FROM medicines WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

   
    getStats: () => {
        const sql = `
            SELECT
                COUNT(*) as total,
                SUM(status = 'Available') as available,
                SUM(status = 'Low Stock') as lowStock,
                SUM(status = 'Out of Stock') as outOfStock
            FROM medicines
        `;
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    }
};

export default medicine_models;