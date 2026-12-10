const express = require("express");

const router = express.Router();

const {
    createTask,
    getMyTasks,
    getAllTasks,
    getSingleTask,
    updateTask,
    deleteTask,
    assignTask,
    getProjectTasks
} = require("../controller/taskController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");



// Create task - Admin and User
router.post("/createTask", authmiddleware, createTask);


// View own tasks - Admin and User
router.get("/myTasks", authmiddleware, getMyTasks);


// View all tasks - Admin only
router.get(
    "/allTasks",
    authmiddleware,
    authorizedrole("admin"),
    getAllTasks
);


// View one task
router.get("/:taskId", authmiddleware, getSingleTask);


// Update task
router.patch("/:taskId", authmiddleware, updateTask);


// Delete task
router.delete("/:taskId", authmiddleware, deleteTask);

router.patch(
    "/:taskId/assign",
    authmiddleware,
    authorizedrole("admin"),
    assignTask
);
router.get(
    "/project/:projectId",
    authmiddleware,
    getProjectTasks
);
module.exports = router;