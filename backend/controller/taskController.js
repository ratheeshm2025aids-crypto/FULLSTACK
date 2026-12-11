const Task = require("../models/task");
const mongoose = require("mongoose");
const User = require("../models/user");


// 1. CREATE TASK

const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            priority,
            dueDate,
            projectId,
            userId
        } = req.body;

        if (!title || !description || !projectId || !userId) {
            return res.status(400).json({
                success: false,
                message: "Title, description, project and assigned user are required"
            });
        }

        const Project = require("../models/project");
        const Team = require("../models/team");

        // Find project
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        // Find the team associated with the project
        const team = await Team.findById(project.teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        // Only Admin or the project's Team Leader can assign tasks
        if (
            req.user.role !== "admin" &&
            team.leader.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "Only Admin or the respective Team Leader can assign tasks"
            });
        }

        // Check whether the selected user belongs to this team
        const isMember = team.members.some(
            member => member.toString() === userId
        );

        if (!isMember) {
            return res.status(400).json({
                success: false,
                message: "Selected user does not belong to this team"
            });
        }

        const task = await Task.create({
            title,
            description,
            priority,
            dueDate,
            projectId,
            userId
        });

        res.status(201).json({
            success: true,
            message: "Task assigned successfully",
            data: task
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 2. GET MY TASKS

const getMyTasks = async (req, res) => {

    try {

        const tasks = await Task.find({
            userId: req.user.id
        });

        res.status(200).json({
            data: tasks
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// 3. GET ALL TASKS - ADMIN ONLY

const getAllTasks = async (req, res) => {
    try {
        const tasks = await Task.find().populate("userId", "name email");

        res.status(200).json({
            success: true,
            data: tasks
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 4. GET SINGLE TASK

const getSingleTask = async (req, res) => {

    try {

        const { taskId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        let task;

        if (req.user.role === "admin") {

            task = await Task.findById(taskId)
                .populate("userId", "name email");

        } else {

            task = await Task.findOne({
                _id: taskId,
                userId: req.user.id
            });

        }

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            data: task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// 5. UPDATE TASK

const updateTask = async (req, res) => {

    try {

        const { taskId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const { title, description, priority, status, dueDate } = req.body;

        const updateData = {
            title,
            description,
            priority,
            status,
            dueDate
        };

        // Remove fields that were not provided
        Object.keys(updateData).forEach(key => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        });

        let task;

        if (req.user.role === "admin") {

            task = await Task.findByIdAndUpdate(
                taskId,
                updateData,
                { new: true, runValidators: true }
            );

        } else {

            task = await Task.findOneAndUpdate(
                {
                    _id: taskId,
                    userId: req.user.id
                },
                updateData,
                { new: true, runValidators: true }
            );

        }

        if (!task) {
            return res.status(404).json({
                message: "Task not found or access denied"
            });
        }

        res.status(200).json({
            message: "Task updated successfully",
            data: task
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// 6. DELETE TASK

const deleteTask = async (req, res) => {

    try {

        const { taskId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        let task;

        if (req.user.role === "admin") {

            task = await Task.findByIdAndDelete(taskId);

        } else {

            task = await Task.findOneAndDelete({
                _id: taskId,
                userId: req.user.id
            });

        }

        if (!task) {
            return res.status(404).json({
                message: "Task not found or access denied"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};
// ASSIGN TASK TO USER - ADMIN ONLY

const assignTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { userId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(taskId) ||
            !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid task ID or user ID"
            });
        }

        const user = await User.findById(userId);

        if (!user || user.role === "admin") {
            return res.status(404).json({
                message: "Valid normal user not found"
            });
        }

        const task = await Task.findByIdAndUpdate(
            taskId,
            { userId: userId },
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task assigned successfully",
            data: task
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
const getProjectTasks = async (req, res) => {
    try {
        const Project = require("../models/project");
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (req.user.role !== "admin") {
            const Team = require("../models/team");
            const team = await Team.findById(project.teamId);

            if (
                !team ||
                !team.members.some(
                    id => id.toString() === req.user.id
                )
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You are not part of this project"
                });
            }
        }

        const tasks = await Task.find({
            projectId: req.params.projectId
        }).populate("userId", "name email");

        res.status(200).json({
            success: true,
            data: tasks
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createTask,
    getMyTasks,
    getAllTasks,
    getSingleTask,
    updateTask,
    deleteTask,
    assignTask,
    getProjectTasks
};