const Team = require("../models/team");
const User = require("../models/user");

// CREATE TEAM
const createTeam = async (req, res) => {
    try {
        const { teamName, description } = req.body;

        if (!teamName || !description) {
            return res.status(400).json({
                success: false,
                message: "Team name and description are required"
            });
        }

        const team = await Team.create({
            teamName,
            description,
            leader: req.user.id,
            members: [req.user.id]
        });

        res.status(201).json({
            success: true,
            message: "Team created successfully",
            data: team
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL TEAMS
const getTeams = async (req, res) => {
    try {
        const filter = req.user.role === "admin"
            ? {}
            : { members: req.user.id };

        const teams = await Team.find(filter)
            .populate("leader", "name email")
            .populate("members", "name email");

        res.status(200).json({
            success: true,
            data: teams
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ADD TEAM MEMBER
const addMember = async (req, res) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "Please select a user"
            });
        }

        const team = await Team.findById(req.params.teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        // Only admin or team leader can add members
        if (
            req.user.role !== "admin" &&
            team.leader.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "Only admin or team leader can add members"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check whether user is already a member
        const alreadyMember = team.members.some(
            member => member.toString() === userId
        );

        if (alreadyMember) {
            return res.status(400).json({
                success: false,
                message: "User is already a team member"
            });
        }

        team.members.push(user._id);

        await team.save();

        const updatedTeam = await Team.findById(team._id)
            .populate("leader", "name email")
            .populate("members", "name email");

        res.status(200).json({
            success: true,
            message: "Member added successfully",
            data: updatedTeam
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE TEAM
const deleteTeam = async (req, res) => {
    try {
        const team = await Team.findById(req.params.teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        if (
            req.user.role !== "admin" &&
            team.leader.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "Not authorized"
            });
        }

        const Project = require("../models/project");

        const existingProject = await Project.findOne({
            teamId: team._id
        });

        if (existingProject) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete a team connected to a project"
            });
        }

        await Team.findByIdAndDelete(req.params.teamId);

        res.status(200).json({
            success: true,
            message: "Team deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const getTeamById = async (req, res) => {
    try {
        const team = await Team.findById(req.params.teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        const userId = String(req.user.id || req.user._id);

        const isMember = team.members.some(
            member => String(member) === userId
        );

        const isLeader = String(team.leader) === userId;

        if (
            req.user.role !== "admin" &&
            !isMember &&
            !isLeader
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this team"
            });
        }

        await team.populate("leader", "name email");
        await team.populate("members", "name email");

        res.status(200).json({
            success: true,
            data: team
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// GET USERS AVAILABLE FOR ADDING TO A TEAM
const getAvailableUsers = async (req, res) => {
    try {
        const team = await Team.findById(req.params.teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        if (
            req.user.role !== "admin" &&
            team.leader.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "Not authorized"
            });
        }

        const users = await User.find({
            _id: { $nin: team.members }
        }).select("name email");

        res.status(200).json({
            success: true,
            data: users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// UPDATE TEAM DETAILS
const updateTeam = async (req, res) => {
    try {
        const { teamName, description } = req.body;

        const team = await Team.findById(req.params.teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        // Only admin can update team details
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can update team details"
            });
        }

        if (teamName !== undefined) {
            team.teamName = teamName;
        }

        if (description !== undefined) {
            team.description = description;
        }

        await team.save();

        const updatedTeam = await Team.findById(team._id)
            .populate("leader", "name email")
            .populate("members", "name email");

        res.status(200).json({
            success: true,
            message: "Team updated successfully",
            data: updatedTeam
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// REMOVE TEAM MEMBER
const removeMember = async (req, res) => {
    try {
        const { teamId, userId } = req.params;

        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        // Only admin can remove members
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can remove team members"
            });
        }

        // Prevent removing the team leader
        if (team.leader.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: "Team leader cannot be removed"
            });
        }

        const isMember = team.members.some(
            member => member.toString() === userId
        );

        if (!isMember) {
            return res.status(404).json({
                success: false,
                message: "User is not a member of this team"
            });
        }

        team.members = team.members.filter(
            member => member.toString() !== userId
        );

        await team.save();

        const updatedTeam = await Team.findById(team._id)
            .populate("leader", "name email")
            .populate("members", "name email");

        res.status(200).json({
            success: true,
            message: "Member removed successfully",
            data: updatedTeam
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// CHANGE TEAM LEADER (ADMIN ONLY)
const changeTeamLeader = async (req, res) => {
    try {
        const { userId } = req.body;
        const { teamId } = req.params;

        // Only admin can change team leader
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can change the team leader"
            });
        }

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "Please select a new team leader"
            });
        }

        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Add new leader to members if not already present
        if (!team.members.some(member => member.toString() === userId)) {
            team.members.push(userId);
        }

        // Change team leader
        team.leader = userId;

        await team.save();

        const updatedTeam = await Team.findById(teamId)
            .populate("leader", "name email")
            .populate("members", "name email");

        res.status(200).json({
            success: true,
            message: "Team leader changed successfully",
            data: updatedTeam
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
module.exports = {
    createTeam,
    getTeams,
    addMember,
    deleteTeam,
    getTeamById,
     getAvailableUsers,
     updateTeam,
     removeMember,
     changeTeamLeader 
};