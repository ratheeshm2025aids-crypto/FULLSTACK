const express = require("express");
const router = express.Router();

const {
    createClient,
    getClients,
    getClientById,
    updateClient,
    deleteClient
} = require("../controller/clientController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

// Admin only
router.post("/createClient", authmiddleware, authorizedrole("admin"), createClient);
router.patch("/:clientId", authmiddleware, authorizedrole("admin"), updateClient);
router.delete("/:clientId", authmiddleware, authorizedrole("admin"), deleteClient);

// Admin, Team Leader and Members
router.get("/allClients", authmiddleware, getClients);
router.get("/:clientId", authmiddleware, getClientById);

module.exports = router;