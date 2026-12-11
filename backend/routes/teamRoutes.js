const express = require("express");
const router = express.Router();

const {
    createTeam,
    getTeams,
    addMember,
    deleteTeam,
    getTeamById,
    getAvailableUsers,
    updateTeam,
    removeMember,
    changeTeamLeader
} = require("../controller/teamController");

const authmiddleware = require("../middleware/authmiddleware");

router.post("/createTeam", authmiddleware, createTeam);

router.get("/allTeams", authmiddleware, getTeams);

router.patch("/:teamId/addMember", authmiddleware, addMember);

router.get("/:teamId/availableUsers", authmiddleware, getAvailableUsers);

router.put("/:teamId/update", authmiddleware, updateTeam);

router.delete("/:teamId/removeMember/:userId", authmiddleware, removeMember);

router.delete("/:teamId", authmiddleware, deleteTeam);
router.patch("/changeLeader/:teamId", authmiddleware, changeTeamLeader);
router.get("/:teamId", authmiddleware, getTeamById);


module.exports = router;