const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
    projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project"
},

    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Medium"
    },

    status: {
        type: String,
        enum: ["Pending", "In Progress", "Completed"],
        default: "Pending"
    },

    dueDate: {
        type: Date
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);