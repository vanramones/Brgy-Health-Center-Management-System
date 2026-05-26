import session_models from "../models/sessionModels.js";

const session_controllers = {

    heartbeat: async (req, res) => {
        try {
            const { email, name } = req.body;
            if (!email || !name) {
                return res.status(400).json({ success: false, message: "Email and name are required." });
            }
            await session_models.heartbeat(email, name);
            res.json({ success: true, message: "Heartbeat recorded." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    logout: async (req, res) => {
        try {
            const { email } = req.body;
            if (!email) {
                return res.status(400).json({ success: false, message: "Email is required." });
            }
            await session_models.logout(email);
            res.json({ success: true, message: "Session removed." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    getOnline: async (_req, res) => {
        try {
            await session_models.cleanup();
            const data = await session_models.getOnline();
            res.json({ success: true, count: data.length, data });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
};

export default session_controllers;
