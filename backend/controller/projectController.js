const Project = require("../models/project");
const Team = require("../models/team");
const Task = require("../models/task");
const Client = require("../models/client");

// CREATE PROJECT
const createProject = async (req, res) => {
    try {
        const {
            projectName,
            description,
            startDate,
            deadline,
            teamId,
            clientId
        } = req.body;

        if (
            !projectName ||
            !description ||
            !startDate ||
            !deadline ||
            !teamId
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (new Date(deadline) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Deadline cannot be before start date"
            });
        }

        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        // Only Admin or the team's leader can create projects
        if (
            req.user.role !== "admin" &&
            team.leader.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You can create projects only for your own team"
            });
        }

        // Only Admin can assign a client
        if (clientId && req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only Admin can assign clients to projects"
            });
        }

        // Validate client
        if (clientId) {
            const client = await Client.findById(clientId);

            if (!client) {
                return res.status(404).json({
                    success: false,
                    message: "Client not found"
                });
            }
        }

        const project = await Project.create({
            projectName,
            description,
            startDate,
            deadline,
            teamId,
            clientId: clientId || null,
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET PROJECTS
const getProjects = async (req, res) => {
    try {
        let filter = {};

        // Admin can view all projects
        if (req.user.role !== "admin") {
            const teams = await Team.find({
                $or: [
                    { members: req.user.id },
                    { leader: req.user.id }
                ]
            }).select("_id");

            const teamIds = teams.map(team => team._id);

            filter = {
                teamId: { $in: teamIds }
            };
        }

        const projects = await Project.find(filter)
            .populate({
                path: "teamId",
                populate: [
                    { path: "leader", select: "name email" },
                    { path: "members", select: "name email" }
                ]
            })
            .populate("clientId")
            .populate("createdBy", "name email");

        res.status(200).json({
            success: true,
            count: projects.length,
            data: projects
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET SINGLE PROJECT
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate({
                path: "teamId",
                populate: [
                    { path: "leader", select: "name email" },
                    { path: "members", select: "name email" }
                ]
            })
            .populate("clientId")
            .populate("createdBy", "name email");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Admin can view every project
        if (req.user.role !== "admin") {
            const team = project.teamId;

            const isMember = team.members.some(
                member => member._id.toString() === req.user.id
            );

            const isLeader =
                team.leader._id.toString() === req.user.id;

            if (!isMember && !isLeader) {
                return res.status(403).json({
                    success: false,
                    message: "You are not part of this project"
                });
            }
        }

        res.status(200).json({
            success: true,
            data: project
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE PROJECT
const updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Check permissions
        if (req.user.role !== "admin") {
            const team = await Team.findById(project.teamId);

            if (
                !team ||
                team.leader.toString() !== req.user.id
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Only the team leader or admin can update this project"
                });
            }
        }

        // Only Admin can change the client
        if (
            req.body.clientId !== undefined &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "Only Admin can change the project client"
            });
        }

        // Validate client
        if (req.body.clientId) {
            const client = await Client.findById(req.body.clientId);

            if (!client) {
                return res.status(404).json({
                    success: false,
                    message: "Client not found"
                });
            }
        }

        const allowedFields = [
            "projectName",
            "description",
            "startDate",
            "deadline",
            "status"
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                project[field] = req.body[field];
            }
        });

        // Admin can assign or remove a client
        if (
            req.user.role === "admin" &&
            req.body.clientId !== undefined
        ) {
            project.clientId = req.body.clientId || null;
        }

        if (new Date(project.deadline) < new Date(project.startDate)) {
            return res.status(400).json({
                success: false,
                message: "Deadline cannot be before start date"
            });
        }

        await project.save();

        const updatedProject = await Project.findById(project._id)
            .populate("clientId")
            .populate({
                path: "teamId",
                populate: [
                    { path: "leader", select: "name email" },
                    { path: "members", select: "name email" }
                ]
            })
            .populate("createdBy", "name email");

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: updatedProject
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE PROJECT
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (req.user.role !== "admin") {
            const team = await Team.findById(project.teamId);

            if (
                !team ||
                team.leader.toString() !== req.user.id
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Only the team leader or admin can delete this project"
                });
            }
        }

        const existingTasks = await Task.findOne({
            projectId: project._id
        });

        if (existingTasks) {
            return res.status(400).json({
                success: false,
                message: "Delete or move the project's tasks before deleting it"
            });
        }

        await Project.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
};