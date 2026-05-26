import admin_models from "../models/adminModels.js";
import bcrypt from "bcrypt";
import { generateToken } from "../middleware/auth.js";
import { resetAttempts } from "../middleware/rateLimiter.js";

const admin_controllers = {
    login: async (request, response) => {
        try {
            const { username, password } = request.body;
            if (!username || !password) {
                return response.status(400).json({ success: false, message: "Username and password are required." });
            }

            const rows = await admin_models.login(username);
            if (!rows || rows.length === 0) {
                return response.status(401).json({ success: false, message: "Invalid credentials or account is inactive." });
            }

            const admin = rows[0];
            const match = await bcrypt.compare(password, admin.password);
            if (!match) {
                return response.status(401).json({ success: false, message: "Invalid credentials." });
            }

            // Generate JWT token
            const token = generateToken({ id: admin.id, username: admin.username, adminRole: admin.role, role: "admin" });

            // Reset rate limiter on success
            resetAttempts(request);

            response.status(200).json({
                success: true,
                message: "Login successful.",
                token,
                data: {
                    id: admin.id,
                    fullname: admin.fullname,
                    username: admin.username,
                    role: admin.role,
                    status: admin.status,
                },
            });
        } catch (error) {
            response.status(500).json({ success: false, message: `Error: ${error.message}` });
        }
    },

    getAll: async (_request, response) => {
        try {
            const result = await admin_models.getAll();
            response.status(200).json({ success: true, data: result });
        } catch (error) {
            response.status(500).json({ success: false, message: `Error: ${error.message}` });
        }
    },

    getById: async (request, response) => {
        try {
            const result = await admin_models.getById(request.params.id);
            if (!result || result.length === 0) {
                return response.status(404).json({ success: false, message: "Admin not found." });
            }
            response.status(200).json({ success: true, data: result[0] });
        } catch (error) {
            response.status(500).json({ success: false, message: `Error: ${error.message}` });
        }
    },

    create: async (request, response) => {
        try {
            const { fullname, username, password, role } = request.body;
            if (!fullname || !username || !password) {
                return response.status(400).json({ success: false, message: "Fullname, username, and password are required." });
            }

            const exists = await admin_models.usernameExists(username);
            if (exists) {
                return response.status(409).json({ success: false, message: "Username already exists." });
            }

            const result = await admin_models.add(fullname, username, password, role);
            response.status(201).json({ success: true, message: "Admin account created successfully.", data: { id: result.insertId } });
        } catch (error) {
            response.status(500).json({ success: false, message: `Error: ${error.message}` });
        }
    },

    update: async (request, response) => {
        try {
            const id = request.params.id;
            const { fullname, username, role, status } = request.body;

            if (!fullname || !username) {
                return response.status(400).json({ success: false, message: "Fullname and username are required." });
            }

            const exists = await admin_models.usernameExists(username, id);
            if (exists) {
                return response.status(409).json({ success: false, message: "Username already taken by another admin." });
            }

            const result = await admin_models.update(id, fullname, username, role, status);
            if (result.affectedRows === 0) {
                return response.status(404).json({ success: false, message: "Admin not found." });
            }

            response.status(200).json({ success: true, message: "Admin updated successfully." });
        } catch (error) {
            response.status(500).json({ success: false, message: `Error: ${error.message}` });
        }
    },

    updatePassword: async (request, response) => {
        try {
            const id = request.params.id;
            const { password } = request.body;

            if (!password || password.length < 6) {
                return response.status(400).json({ success: false, message: "Password must be at least 6 characters." });
            }

            const result = await admin_models.updatePassword(id, password);
            if (result.affectedRows === 0) {
                return response.status(404).json({ success: false, message: "Admin not found." });
            }

            response.status(200).json({ success: true, message: "Password updated successfully." });
        } catch (error) {
            response.status(500).json({ success: false, message: `Error: ${error.message}` });
        }
    },

    delete: async (request, response) => {
        try {
            const id = request.params.id;

            // Prevent deleting the last Super Admin
            const admin = await admin_models.getById(id);
            if (admin && admin.length > 0 && admin[0].role === "Super Admin") {
                const stats = await admin_models.getStats();
                if (stats.superAdmins <= 1) {
                    return response.status(400).json({ success: false, message: "Cannot delete the last Super Admin account." });
                }
            }

            const result = await admin_models.delete(id);
            if (result.affectedRows === 0) {
                return response.status(404).json({ success: false, message: "Admin not found." });
            }

            response.status(200).json({ success: true, message: "Admin deleted successfully." });
        } catch (error) {
            response.status(500).json({ success: false, message: `Error: ${error.message}` });
        }
    },

    getStats: async (_request, response) => {
        try {
            const result = await admin_models.getStats();
            response.status(200).json({ success: true, data: result });
        } catch (error) {
            response.status(500).json({ success: false, message: `Error: ${error.message}` });
        }
    },
};

export default admin_controllers;
