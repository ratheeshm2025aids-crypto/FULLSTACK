import { useEffect, useState } from "react";
import API from "../components/api";

function Task() {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

   const isAdmin = localStorage.getItem("role") === "admin";

    const [showForm, setShowForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [viewingTask, setViewingTask] = useState(null);

    const [selectedUserId, setSelectedUserId] = useState({});

    const [form, setForm] = useState({
        title: "",
        description: "",
        priority: "Medium",
        status: "Pending",
        dueDate: ""
    });

    // Fetch tasks
    const fetchTasks = async () => {
    try {
        const response = await API.get(
            isAdmin ? "/tasks/allTasks" : "/tasks/myTasks"
        ); 
       

console.log("Admin status:", isAdmin);
console.log("API URL:", response.config.baseURL + response.config.url);
console.log("API response:", response.data);



        console.log("Tasks received:", response.data.data);

        setTasks(response.data.data || []);

    } catch (error) {
        console.log("Task fetching error:", error.response?.data || error.message);
    } finally {
        setLoading(false);
    }
};

    // Fetch users for admin assignment
    const fetchUsers = async () => {
        try {
            const response = await API.get("/users/getusersbyId");

            const userData = response.data.data;

            setUsers(Array.isArray(userData) ? userData : []);
        } catch (error) {
            console.log(error.response?.data || error.message);
            alert("Unable to fetch users");
        }
    };

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login first");
            setLoading(false);
            return;
        }

        fetchTasks();

        if (isAdmin) {
            fetchUsers();
        }
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Clear form
    const clearForm = () => {
        setForm({
            title: "",
            description: "",
            priority: "Medium",
            status: "Pending",
            dueDate: ""
        });

        setEditingTask(null);
        setShowForm(false);
    };

    // Create or update task
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const taskData = {
                ...form,
                dueDate: form.dueDate || null
            };

            if (editingTask) {
                await API.patch(
                    `/tasks/${editingTask._id}`,
                    taskData
                );

                alert("Task updated successfully");
            } else {
                await API.post("/tasks/createTask", taskData);

                alert("Task created successfully");
            }

            clearForm();
            fetchTasks();

        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Something went wrong");
        }
    };

    // Edit task
    const handleEdit = (task) => {
        setEditingTask(task);

        setForm({
            title: task.title,
            description: task.description,
            priority: task.priority,
            status: task.status,
            dueDate: task.dueDate
                ? new Date(task.dueDate).toISOString().split("T")[0]
                : ""
        });

        setShowForm(true);
        setViewingTask(null);
    };

    // Delete task
    const handleDelete = async (taskId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        try {
            await API.delete(`/tasks/${taskId}`);

            alert("Task deleted successfully");
            fetchTasks();

        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Unable to delete task");
        }
    };

    // Assign task to user
    const handleAssign = async (taskId) => {
        const userId = selectedUserId[taskId];

        if (!userId) {
            alert("Please select a user");
            return;
        }

        try {
            await API.patch(
                `/tasks/${taskId}/assign`,
                { userId }
            );

            alert("Task assigned successfully");

            setSelectedUserId({
                ...selectedUserId,
                [taskId]: ""
            });

            fetchTasks();

        } catch (error) {
            console.log(error.response?.data || error.message);
            alert(error.response?.data?.message || "Unable to assign task");
        }
    };

    if (loading) {
        return <h2 className="text-center mt-10">Loading tasks...</h2>;
    }

    return (
        <div className="max-w-6xl mx-auto p-6">

            {/* Heading */}
            <div className="flex justify-between items-center mb-6">

                <h1 className="text-3xl font-bold">
                    {isAdmin ? "Manage Tasks" : "My Tasks"}
                </h1>

                <button
                    onClick={() => {
                        clearForm();
                        setShowForm(true);
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                    Create Task
                </button>

            </div>

            {/* Create and Edit Form */}
            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="bg-white shadow-md rounded p-6 mb-8 space-y-4"
                >

                    <h2 className="text-xl font-semibold">
                        {editingTask ? "Edit Task" : "Create Task"}
                    </h2>

                    <div>
                        <label className="block mb-1">Title</label>

                        <input
                            type="text"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            required
                            placeholder="Enter task title"
                            className="w-full border p-2 rounded"
                        />
                    </div>

                    <div>
                        <label className="block mb-1">Description</label>

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            required
                            placeholder="Enter task description"
                            className="w-full border p-2 rounded"
                        />
                    </div>

                    <div>
                        <label className="block mb-1">Priority</label>

                        <select
                            name="priority"
                            value={form.priority}
                            onChange={handleChange}
                            className="w-full border p-2 rounded"
                        >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>
                    </div>

                    <div>
                        <label className="block mb-1">Status</label>

                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className="w-full border p-2 rounded"
                        >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <div>
                        <label className="block mb-1">Due Date</label>

                        <input
                            type="date"
                            name="dueDate"
                            value={form.dueDate}
                            onChange={handleChange}
                            className="w-full border p-2 rounded"
                        />
                    </div>

                    <div className="flex gap-3">

                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-4 py-2 rounded"
                        >
                            {editingTask ? "Update Task" : "Save Task"}
                        </button>

                        <button
                            type="button"
                            onClick={clearForm}
                            className="bg-gray-500 text-white px-4 py-2 rounded"
                        >
                            Cancel
                        </button>

                    </div>

                </form>
            )}

            {/* Task Details */}
            {viewingTask && (
                <div className="bg-gray-100 p-5 rounded mb-6">

                    <h2 className="text-xl font-bold mb-3">
                        Task Details
                    </h2>

                    <p><strong>Title:</strong> {viewingTask.title}</p>

                    <p className="mt-2">
                        <strong>Description:</strong> {viewingTask.description}
                    </p>

                    <p className="mt-2">
                        <strong>Priority:</strong> {viewingTask.priority}
                    </p>

                    <p className="mt-2">
                        <strong>Status:</strong> {viewingTask.status}
                    </p>

                    <p className="mt-2">
                        <strong>Due Date:</strong>{" "}
                        {viewingTask.dueDate
                            ? new Date(viewingTask.dueDate).toLocaleDateString()
                            : "Not specified"}
                    </p>

                    <button
                        onClick={() => setViewingTask(null)}
                        className="bg-gray-600 text-white px-4 py-2 rounded mt-4"
                    >
                        Close
                    </button>

                </div>
            )}

            {/* Task List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {tasks.length === 0 ? (
                    <p className="text-gray-600">No tasks available.</p>
                ) : (

                    tasks.map((task) => (

                        <div
                            key={task._id}
                            className="bg-white shadow-md rounded p-5"
                        >

                            <h2 className="text-xl font-bold">
                                {task.title}
                            </h2>

                            <p className="text-gray-600 mt-2">
                                {task.description}
                            </p>

                            <p className="mt-3">
                                <strong>Priority:</strong> {task.priority}
                            </p>

                            <p>
                                <strong>Status:</strong> {task.status}
                            </p>

                            <p>
                                <strong>Due Date:</strong>{" "}
                                {task.dueDate
                                    ? new Date(task.dueDate).toLocaleDateString()
                                    : "Not specified"}
                            </p>

                            {isAdmin && task.userId && (
                                <p className="mt-2">
                                    <strong>Assigned To:</strong>{" "}
                                    {task.userId.name || "User"}
                                </p>
                            )}

                            {/* View Button */}
                            <button
                                onClick={() => setViewingTask(task)}
                                className="bg-gray-600 text-white px-3 py-2 rounded mt-4 mr-2"
                            >
                                View
                            </button>

                            {/* Edit Button */}
                            <button
                                onClick={() => handleEdit(task)}
                                className="bg-blue-600 text-white px-3 py-2 rounded mt-4 mr-2"
                            >
                                Edit
                            </button>

                            {/* Delete Button */}
                            <button
                                onClick={() => handleDelete(task._id)}
                                className="bg-red-600 text-white px-3 py-2 rounded mt-4"
                            >
                                Delete
                            </button>

                            {/* Admin Assignment */}
                            {isAdmin && (
                                <div className="mt-5 border-t pt-4">

                                    <label className="block mb-2 font-semibold">
                                        Assign Task to User
                                    </label>

                                    <select
                                        value={selectedUserId[task._id] || ""}
                                        onChange={(e) =>
                                            setSelectedUserId({
                                                ...selectedUserId,
                                                [task._id]: e.target.value
                                            })
                                        }
                                        className="w-full border p-2 rounded mb-3"
                                    >
                                        <option value="">
                                            Select User
                                        </option>

                                        {users
                                            .filter((user) => user.role !== "admin")
                                            .map((user) => (
                                                <option
                                                    key={user._id}
                                                    value={user._id}
                                                >
                                                    {user.name} ({user.email})
                                                </option>
                                            ))}
                                    </select>

                                    <button
                                        onClick={() => handleAssign(task._id)}
                                        className="bg-purple-600 text-white px-4 py-2 rounded"
                                    >
                                        Assign Task
                                    </button>

                                </div>
                            )}

                        </div>

                    ))

                )}

            </div>

        </div>
    );
}

export default Task;