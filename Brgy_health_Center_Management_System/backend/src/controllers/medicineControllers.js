import medicine_models from "../models/medicineModels.js";
import notification_models from "../models/notificationModels.js";


const medicine_controllers = {
   
    create: async (req, res) => {
        try {
            const { name, category, quantity, unit, expiry_date, description } = req.body;
            if (!name || quantity === undefined) {
                return res.status(400).json({ success: false, message: "Name and quantity are required." });
            }
            const image = req.file ? `/uploads/medicines/${req.file.filename}` : "";
            const qty = Number(quantity);
            await medicine_models.add(name, category, qty, unit, expiry_date, description, image);

            // Notify admin if stock is low
            if (qty <= 10 && qty > 0) {
                try { await notification_models.add("admin", "admin", "Low Stock Alert", `${name} has only ${qty} ${unit || "pcs"} remaining.`, "/admin/medicines"); } catch (_) {}
            } else if (qty <= 0) {
                try { await notification_models.add("admin", "admin", "Out of Stock Alert", `${name} is now out of stock.`, "/admin/medicines"); } catch (_) {}
            }

            res.status(201).json({ success: true, message: "Medicine added." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    
    getAll: async (_req, res) => {
        try {
            const data = await medicine_models.getAll();
            res.json({ success: true, data });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

   
    getAvailable: async (_req, res) => {
        try {
            const data = await medicine_models.getAvailable();
            res.json({ success: true, data });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    getById: async (req, res) => {
        try {
            const data = await medicine_models.getById(req.params.id);
            if (!data) return res.status(404).json({ success: false, message: "Medicine not found." });
            res.json({ success: true, data });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    
    update: async (req, res) => {
        try {
            const { name, category, quantity, unit, expiry_date, description } = req.body;
            if (!name || quantity === undefined) {
                return res.status(400).json({ success: false, message: "Name and quantity are required." });
            }
            const image = req.file ? `/uploads/medicines/${req.file.filename}` : null;
            const qty = Number(quantity);
            await medicine_models.update(req.params.id, name, category, qty, unit, expiry_date, description, image);

            // Notify admin if stock is low
            if (qty <= 10 && qty > 0) {
                try { await notification_models.add("admin", "admin", "Low Stock Alert", `${name} has only ${qty} ${unit || "pcs"} remaining.`, "/admin/medicines"); } catch (_) {}
            } else if (qty <= 0) {
                try { await notification_models.add("admin", "admin", "Out of Stock Alert", `${name} is now out of stock.`, "/admin/medicines"); } catch (_) {}
            }

            res.json({ success: true, message: "Medicine updated." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

   
    delete: async (req, res) => {
        try {
            await medicine_models.remove(req.params.id);
            res.json({ success: true, message: "Medicine deleted." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    
    getStats: async (_req, res) => {
        try {
            const data = await medicine_models.getStats();
            res.json({ success: true, data });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
};

export default medicine_controllers;
