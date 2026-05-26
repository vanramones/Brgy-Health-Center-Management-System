import resident_models from "../models/residentModels.js";


const resident_controllers = {
   
    create: async (request, response) => {
        try {
            const { fullname, age, gender, contact, address } = request.body;

            if (!fullname || !age || !gender) {
                response.status(400).json({ message: "Fullname, age, and gender are required." });
                return;
            }

            const result = await resident_models.add(fullname, age, gender, contact, address);
            response.status(201).json({
                message: "Resident added successfully!",
                resident: {
                    id: result.insertId,
                    fullname,
                    age,
                    gender,
                    contact: contact || "",
                    address: address || "",
                    status: "Active",
                }
            });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

   
    getAll: async (_request, response) => {
        try {
            const result = await resident_models.getAll();
            const residents = result.map((row) => ({
                id: row.id,
                fullname: row.fullname,
                age: row.age,
                gender: row.gender,
                contact: row.contact,
                address: row.address,
                status: row.status,
                createdAt: row.created_at,
                updatedAt: row.updated_at,
            }));
            response.status(200).json({ data: residents });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

   
    getById: async (request, response) => {
        try {
            const { id } = request.params;
            const row = await resident_models.getById(id);
            if (!row) {
                response.status(404).json({ message: "Resident not found." });
                return;
            }
            response.status(200).json({
                data: {
                    id: row.id,
                    fullname: row.fullname,
                    age: row.age,
                    gender: row.gender,
                    contact: row.contact,
                    address: row.address,
                    status: row.status,
                }
            });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

 
    update: async (request, response) => {
        try {
            const { id } = request.params;
            const { fullname, age, gender, contact, address, status } = request.body;

            if (!fullname || !age || !gender) {
                response.status(400).json({ message: "Fullname, age, and gender are required." });
                return;
            }

            const result = await resident_models.update(id, fullname, age, gender, contact, address, status);
            if (result.affectedRows === 1) {
                response.status(200).json({ message: "Resident updated successfully." });
            } else {
                response.status(404).json({ message: "Resident not found." });
            }
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    
    delete: async (request, response) => {
        try {
            const { id } = request.params;
            const result = await resident_models.remove(id);
            if (result.affectedRows === 1) {
                response.status(200).json({ message: "Resident deleted successfully." });
            } else {
                response.status(404).json({ message: "Resident not found." });
            }
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

  
    getStats: async (_request, response) => {
        try {
            const stats = await resident_models.getStats();
            response.status(200).json({
                data: {
                    total: stats.total || 0,
                    active: stats.active || 0,
                    inactive: stats.inactive || 0,
                }
            });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    }
};

export default resident_controllers;
