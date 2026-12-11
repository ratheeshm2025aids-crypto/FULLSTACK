const Client = require("../models/client");
const Project = require("../models/project");
const Team = require("../models/team");

// 1. Add a new client (Admin only)
const createClient = async (req, res) => {
    try {
        const {
            clientName,
            companyName,
            email,
            phone,
            address,
            description
        } = req.body;

        if (!clientName || !companyName || !email || !phone || !address) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const existingClient = await Client.findOne({ email });

        if (existingClient) {
            return res.status(409).json({
                success: false,
                message: "Client with this email already exists"
            });
        }

        const client = await Client.create({
            clientName,
            companyName,
            email,
            phone,
            address,
            description,
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Client created successfully",
            data: client
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 2. Get clients (Admin gets all; others get their project clients)
const getClients = async (req, res) => {
    try {
        let clients;

        if (req.user.role === "admin") {
            clients = await Client.find().sort({ createdAt: -1 });
        } else {
            const teams = await Team.find({
                $or: [
                    { leader: req.user.id },
                    { members: req.user.id }
                ]
            });

            const teamIds = teams.map(team => team._id);

            const projects = await Project.find({
                teamId: { $in: teamIds },
                clientId: { $ne: null }
            }).distinct("clientId");

            clients = await Client.find({
                _id: { $in: projects }
            }).sort({ createdAt: -1 });
        }

        res.status(200).json({
            success: true,
            count: clients.length,
            data: clients
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. Get a single client
const getClientById = async (req, res) => {
    try {
        const client = await Client.findById(req.params.clientId);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found"
            });
        }

        if (req.user.role !== "admin") {
            const teams = await Team.find({
                $or: [
                    { leader: req.user.id },
                    { members: req.user.id }
                ]
            });

            const teamIds = teams.map(team => team._id);

            const project = await Project.findOne({
                clientId: client._id,
                teamId: { $in: teamIds }
            });

            if (!project) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot access this client"
                });
            }
        }

        res.status(200).json({
            success: true,
            data: client
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 4. Update client (Admin only)
const updateClient = async (req, res) => {
    try {
        const {
            clientName,
            companyName,
            email,
            phone,
            address,
            description
        } = req.body;

        const client = await Client.findById(req.params.clientId);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found"
            });
        }

        if (email && email !== client.email) {
            const existingClient = await Client.findOne({ email });

            if (existingClient) {
                return res.status(409).json({
                    success: false,
                    message: "Email already belongs to another client"
                });
            }
        }

        const updatedClient = await Client.findByIdAndUpdate(
            req.params.clientId,
            {
                clientName,
                companyName,
                email,
                phone,
                address,
                description
            },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: "Client updated successfully",
            data: updatedClient
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 5. Delete client (Admin only)
const deleteClient = async (req, res) => {
    try {
        const client = await Client.findById(req.params.clientId);

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found"
            });
        }

        const projectExists = await Project.findOne({
            clientId: client._id
        });

        if (projectExists) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete client because it is assigned to a project"
            });
        }

        await Client.findByIdAndDelete(req.params.clientId);

        res.status(200).json({
            success: true,
            message: "Client deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createClient,
    getClients,
    getClientById,
    updateClient,
    deleteClient
};