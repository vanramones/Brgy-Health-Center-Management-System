import database from "../configs/database.js";

/**
 * Health Record Models
 * Layunin: CRUD operations para sa per-patient health tracking
 * Table: health_records
 */
const health_record_models = {
    createTable: () => {
        const sql = `
            CREATE TABLE IF NOT EXISTS health_records (
                id INT AUTO_INCREMENT PRIMARY KEY,
                record_id VARCHAR(20) NOT NULL UNIQUE,
                resident_id INT DEFAULT NULL,
                patient VARCHAR(255) NOT NULL,
                patient_email VARCHAR(255) DEFAULT '',
                type VARCHAR(100) NOT NULL,
                record_date VARCHAR(50) NOT NULL,
                doctor VARCHAR(255) DEFAULT '',
                blood_pressure VARCHAR(20) DEFAULT '',
                weight VARCHAR(20) DEFAULT '',
                temperature VARCHAR(20) DEFAULT '',
                diagnosis VARCHAR(500) DEFAULT '',
                notes TEXT DEFAULT NULL,
                created_by VARCHAR(255) DEFAULT '',
                updated_by VARCHAR(255) DEFAULT '',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `;
        database.query(sql, (error) => {
            if (error) console.log("Error creating health_records table:", error.message);
            else console.log("Health records table ready.");
        });

        // Migration: add created_by and updated_by columns if they don't exist
        const alterSql1 = "ALTER TABLE health_records ADD COLUMN IF NOT EXISTS created_by VARCHAR(255) DEFAULT ''";
        const alterSql2 = "ALTER TABLE health_records ADD COLUMN IF NOT EXISTS updated_by VARCHAR(255) DEFAULT ''";
        database.query(alterSql1, () => {});
        database.query(alterSql2, () => {});
    },

    getNextId: () => {
        const sql = "SELECT record_id FROM health_records ORDER BY id DESC LIMIT 1";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) return reject(error);
                if (result.length === 0) return resolve("R-3001");
                const lastNum = parseInt(result[0].record_id.replace("R-", ""), 10);
                resolve(`R-${lastNum + 1}`);
            });
        });
    },

    add: (data) => {
        const sql = `INSERT INTO health_records
            (record_id, resident_id, patient, patient_email, type, record_date, doctor, blood_pressure, weight, temperature, diagnosis, notes, created_by, updated_by)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
        const params = [
            data.record_id,
            data.resident_id || null,
            data.patient,
            data.patient_email || "",
            data.type,
            data.record_date,
            data.doctor || "",
            data.blood_pressure || "",
            data.weight || "",
            data.temperature || "",
            data.diagnosis || "",
            data.notes || null,
            data.created_by || "",
            data.created_by || "",
        ];
        return new Promise((resolve, reject) => {
            database.query(sql, params, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    getAll: () => {
        const sql = "SELECT * FROM health_records ORDER BY id DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    getByResident: (residentId) => {
        const sql = "SELECT * FROM health_records WHERE resident_id = ? ORDER BY id DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, [residentId], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    getByEmail: (email) => {
        const sql = "SELECT * FROM health_records WHERE patient_email = ? ORDER BY id DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, [email], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    getByPatient: (patient) => {
        const sql = "SELECT * FROM health_records WHERE patient = ? ORDER BY id DESC";
        return new Promise((resolve, reject) => {
            database.query(sql, [patient], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    update: (recordId, data) => {
        const sql = `UPDATE health_records SET
            resident_id = ?, patient = ?, patient_email = ?, type = ?, record_date = ?, doctor = ?,
            blood_pressure = ?, weight = ?, temperature = ?, diagnosis = ?, notes = ?, updated_by = ?
            WHERE record_id = ?`;
        const params = [
            data.resident_id || null,
            data.patient,
            data.patient_email || "",
            data.type,
            data.record_date,
            data.doctor || "",
            data.blood_pressure || "",
            data.weight || "",
            data.temperature || "",
            data.diagnosis || "",
            data.notes || null,
            data.updated_by || "",
            recordId,
        ];
        return new Promise((resolve, reject) => {
            database.query(sql, params, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    remove: (recordId) => {
        const sql = "DELETE FROM health_records WHERE record_id = ?";
        return new Promise((resolve, reject) => {
            database.query(sql, [recordId], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
};

export default health_record_models;
