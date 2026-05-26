import health_record_models from "../models/healthRecordModels.js";
import notification_models from "../models/notificationModels.js";

const mapRow = (row) => ({
    id: row.record_id,
    residentId: row.resident_id,
    patient: row.patient,
    patientEmail: row.patient_email,
    type: row.type,
    date: row.record_date,
    doctor: row.doctor,
    bloodPressure: row.blood_pressure,
    weight: row.weight,
    temperature: row.temperature,
    diagnosis: row.diagnosis,
    notes: row.notes || "",
    createdBy: row.created_by || "",
    updatedBy: row.updated_by || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
});

const health_record_controllers = {
    create: async (request, response) => {
        try {
            const {
                residentId, patient, patientEmail, type, date, doctor,
                bloodPressure, weight, temperature, diagnosis, notes, createdBy,
            } = request.body;

            if (!patient || !type || !date) {
                return response.status(400).json({ message: "Patient, type, and date are required." });
            }

            const recordId = await health_record_models.getNextId();
            await health_record_models.add({
                record_id: recordId,
                resident_id: residentId,
                patient,
                patient_email: patientEmail,
                type,
                record_date: date,
                doctor,
                blood_pressure: bloodPressure,
                weight,
                temperature,
                diagnosis,
                notes,
                created_by: createdBy || "",
            });

            // Notify patient about new health record
            if (patientEmail) {
                try {
                    await notification_models.add(
                        "user", patientEmail,
                        "New Health Record Added",
                        `A new ${type} record has been added to your health records${createdBy ? ` by ${createdBy}` : ""}.`,
                        "/health-records"
                    );
                } catch (_) { /* silent */ }
            }

            response.status(201).json({
                message: "Health record added successfully!",
                record: {
                    id: recordId, residentId, patient, patientEmail, type, date,
                    doctor, bloodPressure, weight, temperature, diagnosis, notes,
                },
            });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    getAll: async (_request, response) => {
        try {
            const rows = await health_record_models.getAll();
            response.status(200).json({ data: rows.map(mapRow) });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    getByResident: async (request, response) => {
        try {
            const { id } = request.params;
            const rows = await health_record_models.getByResident(id);
            response.status(200).json({ data: rows.map(mapRow) });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    getByUser: async (request, response) => {
        try {
            const { email, patient } = request.query;
            const results = [];
            if (email) results.push(...(await health_record_models.getByEmail(email)));
            if (patient) results.push(...(await health_record_models.getByPatient(patient)));
            // De-duplicate by record_id
            const seen = new Set();
            const unique = [];
            for (const row of results) {
                if (seen.has(row.record_id)) continue;
                seen.add(row.record_id);
                unique.push(row);
            }
            unique.sort((a, b) => (b.id || 0) - (a.id || 0));
            response.status(200).json({ data: unique.map(mapRow) });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    update: async (request, response) => {
        try {
            const { id } = request.params;
            const {
                residentId, patient, patientEmail, type, date, doctor,
                bloodPressure, weight, temperature, diagnosis, notes, updatedBy,
            } = request.body;

            if (!patient || !type || !date) {
                return response.status(400).json({ message: "Patient, type, and date are required." });
            }

            const result = await health_record_models.update(id, {
                resident_id: residentId,
                patient,
                patient_email: patientEmail,
                type,
                record_date: date,
                doctor,
                blood_pressure: bloodPressure,
                weight,
                temperature,
                diagnosis,
                notes,
                updated_by: updatedBy || "",
            });

            if (result.affectedRows === 1) {
                // Notify patient about record update
                if (patientEmail) {
                    try {
                        await notification_models.add(
                            "user", patientEmail,
                            "Health Record Updated",
                            `Your ${type} record (${id}) has been updated${updatedBy ? ` by ${updatedBy}` : ""}.`,
                            "/health-records"
                        );
                    } catch (_) { /* silent */ }
                }
                response.status(200).json({ message: "Health record updated successfully." });
            } else {
                response.status(404).json({ message: "Health record not found." });
            }
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    delete: async (request, response) => {
        try {
            const { id } = request.params;
            const result = await health_record_models.remove(id);
            if (result.affectedRows === 1) {
                response.status(200).json({ message: "Health record deleted successfully." });
            } else {
                response.status(404).json({ message: "Health record not found." });
            }
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },
};

export default health_record_controllers;
