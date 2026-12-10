const express = require("express");
const router = express.Router();

const {
    createTeam,
    getTeams,
    addMember,
    deleteTeam,
    getTeamById,
     getAvailableUsers
} = require("../controller/teamController");

const authmiddleware = require("../middleware/authmiddleware");

router.post("/createTeam", authmiddleware, createTeam);

router.get("/allTeams", authmiddleware, getTeams);

router.patch("/:teamId/addMember", authmiddleware, addMember);

router.delete("/:teamId", authmiddleware, deleteTeam);
router.get("/:teamId", authmiddleware, getTeamById);
router.get("/:teamId/availableUsers", authmiddleware, getAvailableUsers);

module.exports = router;