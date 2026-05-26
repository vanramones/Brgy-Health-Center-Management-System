import database from "../configs/database.js";


const service_models = {
   
    createTable: () => {
        const sql = `
            CREATE TABLE IF NOT EXISTS services (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT DEFAULT '',
                category VARCHAR(100) DEFAULT '',
                duration VARCHAR(50) DEFAULT '30 mins',
                price VARCHAR(50) DEFAULT 'Free',
                available TINYINT(1) DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        database.query(sql, (error) => {
            if (error) console.log("Error creating services table:", error.message);
            else {
                // Seed default services if empty
                database.query("SELECT COUNT(*) as count FROM services", (err, rows) => {
                    if (err) return;
                    if (rows[0].count === 0) {
                        const defaults = [
                            ["General Checkup", "Comprehensive health examination for all ages, including vital signs and physical assessment.", "Primary Care", "30 mins", "Free", 1],
                            ["Vaccination", "Immunization services for children and adults following DOH schedules.", "Preventive Care", "15 mins", "Free", 1],
                            ["Maternal Care", "Prenatal and postnatal care, including checkups, monitoring, and counseling for mothers.", "Maternal Health", "45 mins", "Free", 1],
                            ["Dental Services", "Basic dental checkups, oral hygiene guidance, and referrals for treatments.", "Dental Care", "30 mins", "Free", 1],
                            ["Blood Pressure Check", "Regular blood pressure monitoring and hypertension screening for all ages.", "Screening", "15 mins", "Free", 1],
                            ["Diabetes Screening", "Blood sugar testing, risk assessment, and lifestyle counseling.", "Screening", "30 mins", "Free", 1],
                            ["Child Health Check", "Growth monitoring, developmental assessments, and pediatric care for children.", "Pediatric Care", "30 mins", "Free", 1],
                            ["Family Planning", "Counseling, education, and contraceptive services for reproductive health.", "Reproductive Health", "25 mins", "Free", 0],
                        ];
                        const insertSql = "INSERT INTO services (title, description, category, duration, price, available) VALUES ?";
                        database.query(insertSql, [defaults], (e) => {
                            if (e) console.log("Error seeding services:", e.message);
                            else console.log("Default services seeded.");
                        });
                    }
                });
                console.log("Services table ready.");
            }
        });
    },

   
    getAll: () => {
        const sql = "SELECT * FROM services ORDER BY id ASC";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

  
    getAvailable: () => {
        const sql = "SELECT * FROM services WHERE available = 1 ORDER BY id ASC";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

   
    getById: (id) => {
        const sql = "SELECT * FROM services WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result[0] || null);
            });
        });
    },

   
    add: (title, description, category, duration, price) => {
        const sql = "INSERT INTO services (title, description, category, duration, price) VALUES (?,?,?,?,?)";
        return new Promise((resolve, reject) => {
            database.query(sql, [title, description || "", category || "", duration || "30 mins", price || "Free"], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    
    update: (id, title, description, category, duration, price) => {
        const sql = "UPDATE services SET title=?, description=?, category=?, duration=?, price=? WHERE id=?";
        return new Promise((resolve, reject) => {
            database.query(sql, [title, description || "", category || "", duration || "30 mins", price || "Free", id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

   
    toggleAvailable: (id, available) => {
        const sql = "UPDATE services SET available = ? WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [available ? 1 : 0, id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    remove: (id) => {
        const sql = "DELETE FROM services WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
};

export default service_models;
