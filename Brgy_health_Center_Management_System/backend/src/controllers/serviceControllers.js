import service_models from "../models/serviceModels.js";


const service_controllers = {
   
    getAll: async (_req, res) => {
        try {
            const data = await service_models.getAll();
            res.json({ success: true, data });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

   
    getAvailable: async (_req, res) => {
        try {
            const data = await service_models.getAvailable();
            res.json({ success: true, data });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

   
    getById: async (req, res) => {
        try {
            const data = await service_models.getById(req.params.id);
            if (!data) return res.status(404).json({ success: false, message: "Service not found." });
            res.json({ success: true, data });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

  
    create: async (req, res) => {
        try {
            const { title, description, category, duration, price } = req.body;
            if (!title) return res.status(400).json({ success: false, message: "Title is required." });
            await service_models.add(title, description, category, duration, price);
            res.status(201).json({ success: true, message: "Service created." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

  
    update: async (req, res) => {
        try {
            const { title, description, category, duration, price } = req.body;
            if (!title) return res.status(400).json({ success: false, message: "Title is required." });
            const result = await service_models.update(req.params.id, title, description, category, duration, price);
            if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Service not found." });
            res.json({ success: true, message: "Service updated." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

  
    toggleAvailable: async (req, res) => {
        try {
            const { available } = req.body;
            const result = await service_models.toggleAvailable(req.params.id, available);
            if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Service not found." });
            res.json({ success: true, message: `Service ${available ? "activated" : "disabled"}.` });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

   
    delete: async (req, res) => {
        try {
            const result = await service_models.remove(req.params.id);
            if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Service not found." });
            res.json({ success: true, message: "Service deleted." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },
};

export default service_controllers;
