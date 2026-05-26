import appointment_models from "../models/appointmentModels.js";
import notification_models from "../models/notificationModels.js";

const appointment_controllers = {
    create: async (request, response) => {
        try {
            const { patient, patientEmail, service, date, time, notes } = request.body;

            if (!patient || !service || !date || !time) {
                response.status(400).json({ message: "Patient, service, date, and time are required." });
                return;
            }

            const appointmentId = await appointment_models.getNextId();
            await appointment_models.addAppointment(appointmentId, patient, patientEmail || "", service, date, time, notes || "");

            // Notify admin about new appointment
            try {
                await notification_models.add(
                    "admin", "admin",
                    "New Appointment Booked",
                    `${patient} booked an appointment for ${service} on ${date} at ${time}.`,
                    "/admin/appointments"
                );
            } catch (_) { /* silent */ }

            response.status(201).json({
                message: "Appointment booked successfully!",
                appointment: {
                    id: appointmentId,
                    patient,
                    patientEmail: patientEmail || "",
                    service,
                    date,
                    time,
                    notes: notes || "",
                    status: "Scheduled",
                }
            });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    getAll: async (_request, response) => {
        try {
            const result = await appointment_models.getAll();
            const appointments = result.map((row) => ({
                id: row.appointment_id,
                patient: row.patient,
                patientEmail: row.patient_email,
                service: row.service,
                date: row.date,
                time: row.time,
                notes: row.notes,
                status: row.status,
                handledBy: row.handled_by || "",
                statusUpdatedAt: row.status_updated_at,
                createdAt: row.created_at,
            }));
            response.status(200).json({ data: appointments });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    getByUser: async (request, response) => {
        try {
            const { email, name } = request.query;
            let result;
            if (email) {
                result = await appointment_models.getByEmail(email);
            } else if (name) {
                result = await appointment_models.getByPatient(name);
            } else {
                response.status(400).json({ message: "Email or name query parameter is required." });
                return;
            }
            const appointments = result.map((row) => ({
                id: row.appointment_id,
                patient: row.patient,
                patientEmail: row.patient_email,
                service: row.service,
                date: row.date,
                time: row.time,
                notes: row.notes,
                status: row.status,
                handledBy: row.handled_by || "",
                statusUpdatedAt: row.status_updated_at,
                createdAt: row.created_at,
            }));
            response.status(200).json({ data: appointments });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    updateStatus: async (request, response) => {
        try {
            const { id } = request.params;
            const { status, handledBy } = request.body;

            const validStatuses = ["Scheduled", "In Progress", "Completed", "Cancelled"];
            if (!validStatuses.includes(status)) {
                response.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
                return;
            }

            const result = await appointment_models.updateStatus(id, status, handledBy || "");
            if (result.affectedRows === 1) {
                // Notify the patient about status change
                try {
                    const rows = await appointment_models.getAll();
                    const appt = rows.find(r => r.appointment_id === id);
                    if (appt && appt.patient_email) {
                        await notification_models.add(
                            "user", appt.patient_email,
                            "Appointment Status Updated",
                            `Your appointment (${id}) for ${appt.service} has been updated to "${status}".`,
                            "/health-records"
                        );
                    }
                } catch (_) { /* silent */ }
                response.status(200).json({ message: "Status updated successfully." });
            } else {
                response.status(404).json({ message: "Appointment not found." });
            }
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    delete: async (request, response) => {
        try {
            const { id } = request.params;
            const result = await appointment_models.deleteAppointment(id);
            if (result.affectedRows === 1) {
                response.status(200).json({ message: "Appointment deleted successfully." });
            } else {
                response.status(404).json({ message: "Appointment not found." });
            }
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    getStats: async (_request, response) => {
        try {
            const stats = await appointment_models.getStats();
            response.status(200).json({
                data: {
                    total: stats.total || 0,
                    scheduled: stats.scheduled || 0,
                    inProgress: stats.inProgress || 0,
                    completed: stats.completed || 0,
                    cancelled: stats.cancelled || 0,
                }
            });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    }
};

export default appointment_controllers;
