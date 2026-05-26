import database from "../configs/database.js";

/**
 * Resident Models
 * Layunin: Database operations para sa resident/pasienteng pamamahalaan
 * Table: residents
 */
const resident_models = {
    /**
     * Lumikha ng residents table
     * Layunin: I-initialize ang residents table na may tamang schema
     * Auto-runs: Tinatawag sa server startup
     * Columns: id, fullname, age, gender, contact, address, status, timestamps
     */
    createTable: () => {
        const sql = `
            CREATE TABLE IF NOT EXISTS residents (
                id INT AUTO_INCREMENT PRIMARY KEY,
                fullname VARCHAR(255) NOT NULL,
                age INT NOT NULL,
                gender ENUM('Male', 'Female') NOT NULL,
                contact VARCHAR(50) DEFAULT '',
                address VARCHAR(500) DEFAULT '',
                status ENUM('Active', 'Inactive') DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `;
        database.query(sql, (error) => {
            if (error) console.log("Error creating residents table:", error.message);
            else console.log("Residents table ready.");
        });
    },

    /**
     * Magdagdag ng bagong resident
     * Layunin: Mag-insert ng bagong resident record na may default 'Active' status
     * Returns: Promise na may insert result
     */
    add: (fullname, age, gender, contact, address) => {
        const sql = "INSERT INTO residents (fullname, age, gender, contact, address) VALUES (?,?,?,?,?)";
        return new Promise((resolve, reject) => {
            database.query(sql, [fullname, age, gender, contact || "", address || ""], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    /**
     * Kumuha ng lahat ng residents
     * Layunin: Kunin ang kumpletong resident list
     * Order: DESC by id (pinakabago muna)
     * Returns: Promise na may array ng resident records
     */
    getAll: () => {
        const sql = "SELECT * FROM residents ORDER BY id DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    /**
     * Kumuha ng resident gamit ang ID
     * Layunin: Kunin ang isang resident para sa pag-edit/viewing
     * Returns: Promise na may resident object o null
     */
    getById: (id) => {
        const sql = "SELECT * FROM residents WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result[0] || null);
            });
        });
    },

    /**
     * I-update ang resident
     * Layunin: Baguhin ang existing na resident details
     * Returns: Promise na may update result
     */
    update: (id, fullname, age, gender, contact, address, status) => {
        const sql = "UPDATE residents SET fullname = ?, age = ?, gender = ?, contact = ?, address = ?, status = ? WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [fullname, age, gender, contact || "", address || "", status || "Active", id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    /**
     * Burahin ang resident
     * Layunin: Alisin ang resident sa system
     * Returns: Promise na may delete result
     */
    remove: (id) => {
        const sql = "DELETE FROM residents WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    /**
     * Kumuha ng resident statistics
     * Layunin: I-calculate ang dashboard stats by status
     * Returns: Promise na may { total, active, inactive }
     */
    getStats: () => {
        const sql = `
            SELECT
                COUNT(*) as total,
                SUM(status = 'Active') as active,
                SUM(status = 'Inactive') as inactive
            FROM residents
        `;
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    }
};

export default resident_models;
