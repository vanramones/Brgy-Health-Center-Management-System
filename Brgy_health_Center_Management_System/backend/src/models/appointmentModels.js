import database from "../configs/database.js";

/**
 * Appointment Models
 * Layunin: Database operations para sa appointment booking at pamamahalaan
 * Table: appointments
 */
const appointment_models = {
    /**
     * Lumikha ng appointments table
     * Layunin: I-initialize ang appointments table na may tamang schema
     * Auto-runs: Tinatawag sa server startup
     * Columns: id, appointment_id, patient, patient_email, service, date, time, notes, status, timestamp
     */
    createTable: () => {
        const sql = `
            CREATE TABLE IF NOT EXISTS appointments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                appointment_id VARCHAR(20) NOT NULL UNIQUE,
                patient VARCHAR(255) NOT NULL,
                patient_email VARCHAR(255) DEFAULT '',
                service VARCHAR(255) NOT NULL,
                date VARCHAR(50) NOT NULL,
                time VARCHAR(20) NOT NULL,
                notes TEXT DEFAULT NULL,
                status ENUM('Scheduled', 'In Progress', 'Completed', 'Cancelled') DEFAULT 'Scheduled',
                handled_by VARCHAR(255) DEFAULT '',
                status_updated_at TIMESTAMP NULL DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        database.query(sql, (error) => {
            if (error) console.log("Error creating appointments table:", error.message);
            else console.log("Appointments table ready.");
        });

        // Migration: add handled_by and status_updated_at columns if they don't exist
        const alterSql1 = "ALTER TABLE appointments ADD COLUMN IF NOT EXISTS handled_by VARCHAR(255) DEFAULT ''";
        const alterSql2 = "ALTER TABLE appointments ADD COLUMN IF NOT EXISTS status_updated_at TIMESTAMP NULL DEFAULT NULL";
        database.query(alterSql1, () => {});
        database.query(alterSql2, () => {});
    },

    /**
     * Bumuo ng susunod na appointment ID
     * Layunin: Lumikha ng sequential appointment IDs (A-1001, A-1002, etc.)
     * Format: A-XXXX kung saan XXXX ay sequential number
     * Returns: Promise na may susunod na appointment ID string
     */
    getNextId: () => {
        const sql = "SELECT appointment_id FROM appointments ORDER BY id DESC LIMIT 1";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else {
                    if (result.length === 0) {
                        resolve("A-1001");
                    } else {
                        const lastNum = parseInt(result[0].appointment_id.replace("A-", ""), 10);
                        resolve(`A-${lastNum + 1}`);
                    }
                }
            });
        });
    },

    /**
     * Magdagdag ng bagong appointment
     * Layunin: Mag-insert ng appointment record na may default 'Scheduled' status
     * Returns: Promise na may insert result
     */
    addAppointment: (appointmentId, patient, patientEmail, service, date, time, notes) => {
        const sql = "INSERT INTO appointments (appointment_id, patient, patient_email, service, date, time, notes) VALUES (?,?,?,?,?,?,?)";
        return new Promise((resolve, reject) => {
            database.query(sql, [appointmentId, patient, patientEmail, service, date, time, notes || null], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    /**
     * Kumuha ng lahat ng appointments
     * Layunin: Kunin ang kumpletong appointment list para sa admin
     * Order: DESC by id (pinakabago muna)
     * Returns: Promise na may array ng appointment records
     */
    getAll: () => {
        const sql = "SELECT * FROM appointments ORDER BY id DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    /**
     * Kumuha ng appointments by email
     * Layunin: I-filter ang appointments para sa partikular na patient email
     * Order: DESC by id (pinakabago muna)
     * Returns: Promise na may array ng appointments ng pasiente
     */
    getByEmail: (email) => {
        const sql = "SELECT * FROM appointments WHERE patient_email = ? ORDER BY id DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, [email], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    /**
     * Kumuha ng appointments by patient name
     * Layunin: I-filter ang appointments para sa partikular na patient name
     * Order: DESC by id (pinakabago muna)
     * Returns: Promise na may array ng appointments ng pasiente
     */
    getByPatient: (patient) => {
        const sql = "SELECT * FROM appointments WHERE patient = ? ORDER BY id DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, [patient], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    /**
     * I-update ang appointment status
     * Layunin: Baguhin ang appointment status (Scheduled, In Progress, Completed, Cancelled)
     * Returns: Promise na may update result
     */
    updateStatus: (appointmentId, status, handledBy) => {
        const sql = "UPDATE appointments SET status = ?, handled_by = ?, status_updated_at = NOW() WHERE appointment_id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [status, handledBy || "", appointmentId], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    /**
     * Burahin ang appointment
     * Layunin: Alisin ang appointment permanently
     * Returns: Promise na may delete result
     */
    deleteAppointment: (appointmentId) => {
        const sql = "DELETE FROM appointments WHERE appointment_id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [appointmentId], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    /**
     * Kumuha ng appointment statistics
     * Layunin: I-calculate ang dashboard stats by status
     * Returns: Promise na may { total, scheduled, inProgress, completed, cancelled }
     */
    getStats: () => {
        const sql = `
            SELECT 
                COUNT(*) as total,
                SUM(status = 'Scheduled') as scheduled,
                SUM(status = 'In Progress') as inProgress,
                SUM(status = 'Completed') as completed,
                SUM(status = 'Cancelled') as cancelled
            FROM appointments
        `;
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result[0]);
            });
        });
    }
};

export default appointment_models;
