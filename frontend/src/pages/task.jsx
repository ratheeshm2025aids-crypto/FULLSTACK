import { useEffect, useState } from "react";
import API from "../components/api";

function Task() {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [viewTask, setViewTask] = useState(null);
    const [editId, setEditId] = useState(null);

    const [form, setForm] = useState({
        title: "",
        description: "",
        priority: "Medium",
        status: "Pending",
        dueDate: ""
    });

    const [projectId, setProjectId] = useState("");
    const [userId, setUserId] = useState("");

    const currentUserId = localStorage.getItem("userId");
    const isAdmin = localStorage.getItem("role") === "admin";

    // Extract arrays from API responses
    const getArray = (response) => {
        return response.data?.data ||
            response.data?.projects ||
            response.data?.tasks ||
            [];
    };

    // Check Team Leader
    const isTeamLeader = projects.some(
        (p) => p.teamId?.leader?._id === currentUserId
    );

    const canCreateTask = isAdmin || isTeamLeader;

    // Fetch projects and tasks
    const loadData = async () => {
        try {
            setLoading(true);

            const projectRes = await API.get("/projects/allProjects");
            const projectData = getArray(projectRes);

            setProjects(projectData);

            let taskData = [];

            if (isAdmin) {
                const res = await API.get("/tasks/allTasks");
                taskData = getArray(res);
            } else {
                const leaderProjects = projectData.filter(
                    (p) => p.teamId?.leader?._id === currentUserId
                );

                if (leaderProjects.length > 0) {
                    const responses = await Promise.all(
                        leaderProjects.map((p) =>
                            API.get(`/tasks/project/${p._id}`)
                        )
                    );

                    taskData = responses.flatMap((res) => getArray(res));
                } else {
                    const res = await API.get("/tasks/myTasks");
                    taskData = getArray(res);
                }
            }

            setTasks(taskData);

        } catch (error) {
            console.error("Error loading tasks:", error);
            alert(error.response?.data?.message || "Failed to load tasks");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Selected project and its team members
    const selectedProject = projects.find(
        (p) => p._id === projectId
    );

    const members = selectedProject?.teamId?.members || [];

    // Reset form
    const resetForm = () => {
        setForm({
            title: "",
            description: "",
            priority: "Medium",
            status: "Pending",
            dueDate: ""
        });

        setProjectId("");
        setUserId("");
        setEditId(null);
        setShowForm(false);
    };

    // Create or update task
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editId) {
                await API.patch(`/tasks/${editId}`, form);
                alert("Task updated successfully");
            } else {
                if (!projectId || !userId) {
                    alert("Please select a project and team member");
                    return;
                }

                await API.post("/tasks/createTask", {
                    ...form,
                    projectId,
                    userId
                });

                alert("Task created successfully");
            }

            resetForm();
            await loadData();

        } catch (error) {
            console.error("Task operation error:", error);
            alert(error.response?.data?.message || "Operation failed");
        }
    };

    // Edit task
    const handleEdit = (task) => {
        setForm({
            title: task.title,
            description: task.description,
            priority: task.priority,
            status: task.status,
            dueDate: task.dueDate
                ? task.dueDate.split("T")[0]
                : ""
        });

        setEditId(task._id);
        setShowForm(true);
        setViewTask(null);
    };

    // Delete task
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {
            await API.delete(`/tasks/${id}`);
            alert("Task deleted successfully");
            await loadData();
        } catch (error) {
            alert(error.response?.data?.message || "Delete failed");
        }
    };

    if (loading) {
        return <p className="p-5">Loading tasks...</p>;
    }

    return (
        <div className="p-6">

            {/* Heading */}
            <h1 className="text-2xl font-bold mb-6">
                {isAdmin
                    ? "Manage Tasks"
                    : isTeamLeader
                    ? "Team Tasks"
                    : "My Tasks"}
            </h1>

            {/* Create Task Button */}
            {canCreateTask && (
                <button
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded mb-5"
                >
                    Create Task
                </button>
            )}

            {/* Task Form */}
            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="bg-white shadow-md rounded p-5 mb-6 space-y-4"
                >
                    <h2 className="text-xl font-semibold">
                        {editId ? "Update Task" : "Create Task"}
                    </h2>

                    {/* Project Selection */}
                    {!editId && (
                        <>
                            <div>
                                <label className="block mb-1">
                                    Select Project
                                </label>

                                <select
                                    value={projectId}
                                    onChange={(e) => {
                                        setProjectId(e.target.value);
                                        setUserId("");
                                    }}
                                    required
                                    className="border p-2 w-full rounded"
                                >
                                    <option value="">Choose Project</option>

                                    {projects
                                        .filter((p) =>
                                            isAdmin ||
                                            p.teamId?.leader?._id === currentUserId
                                        )
                                        .map((p) => (
                                            <option key={p._id} value={p._id}>
                                                {p.projectName}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            {/* Member Selection */}
                            <div>
                                <label className="block mb-1">
                                    Assign To
                                </label>

                                <select
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    required
                                    className="border p-2 w-full rounded"
                                >
                                    <option value="">Choose Team Member</option>

                                    {members.map((member) => (
                                        <option
                                            key={member._id}
                                            value={member._id}
                                        >
                                            {member.name} ({member.email})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </>
                    )}

                    {/* Title */}
                    <div>
                        <label className="block mb-1">Task Title</label>
                        <input
                            type="text"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            required
                            className="border p-2 w-full rounded"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block mb-1">Description</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            required
                            className="border p-2 w-full rounded"
                        />
                    </div>

                    {/* Priority */}
                    <div>
                        <label className="block mb-1">Priority</label>
                        <select
                            name="priority"
                            value={form.priority}
                            onChange={handleChange}
                            className="border p-2 w-full rounded"
                        >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>
                    </div>

                    {/* Status */}
                    <div>
                        <label className="block mb-1">Status</label>
                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className="border p-2 w-full rounded"
                        >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    {/* Due Date */}
                    <div>
                        <label className="block mb-1">Due Date</label>
                        <input
                            type="date"
                            name="dueDate"
                            value={form.dueDate}
                            onChange={handleChange}
                            className="border p-2 w-full rounded"
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3">
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-4 py-2 rounded"
                        >
                            {editId ? "Update Task" : "Create Task"}
                        </button>

                        <button
                            type="button"
                            onClick={resetForm}
                            className="bg-gray-400 text-white px-4 py-2 rounded"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {/* View Task Details */}
            {viewTask && (
                <div className="border rounded p-5 mb-6 bg-gray-50">
                    <h2 className="text-xl font-bold mb-3">
                        {viewTask.title}
                    </h2>

                    <p>
                        <b>Description:</b> {viewTask.description}
                    </p>

                    <p>
                        <b>Priority:</b> {viewTask.priority}
                    </p>

                    <p>
                        <b>Status:</b> {viewTask.status}
                    </p>

                    <p>
                        <b>Assigned To:</b>{" "}
                        {viewTask.userId?.name || "User"}
                    </p>

                    <p>
                        <b>Due Date:</b>{" "}
                        {viewTask.dueDate
                            ? new Date(viewTask.dueDate).toLocaleDateString()
                            : "Not set"}
                    </p>

                    <button
                        onClick={() => setViewTask(null)}
                        className="bg-gray-500 text-white px-4 py-2 rounded mt-3"
                    >
                        Close
                    </button>
                </div>
            )}

            {/* Task List */}
            <div className="grid gap-4">

                {tasks.length === 0 ? (
                    <p>No tasks found.</p>
                ) : (
                    tasks.map((task) => {
                        const assignedUserId =
                            task.userId?._id || task.userId;

                        const canEdit =
                            isAdmin || assignedUserId === currentUserId;

                        return (
                            <div
                                key={task._id}
                                className="border rounded-lg p-5 shadow-sm"
                            >
                                <h2 className="text-lg font-bold">
                                    {task.title}
                                </h2>

                                <p>{task.description}</p>

                                <p>
                                    <b>Assigned To:</b>{" "}
                                    {task.userId?.name || "User"}
                                </p>

                                <p>
                                    <b>Priority:</b> {task.priority}
                                </p>

                                <p>
                                    <b>Status:</b> {task.status}
                                </p>

                                <p>
                                    <b>Due Date:</b>{" "}
                                    {task.dueDate
                                        ? new Date(task.dueDate).toLocaleDateString()
                                        : "Not set"}
                                </p>

                                <div className="flex gap-3 mt-4">
                                    <button
                                        onClick={() => setViewTask(task)}
                                        className="bg-blue-500 text-white px-3 py-1 rounded"
                                    >
                                        View
                                    </button>

                                    {canEdit && (
                                        <>
                                            <button
                                                onClick={() => handleEdit(task)}
                                                className="bg-yellow-500 text-white px-3 py-1 rounded"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => handleDelete(task._id)}
                                                className="bg-red-500 text-white px-3 py-1 rounded"
                                            >
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}

            </div>
        </div>
    );
}

export default Task;