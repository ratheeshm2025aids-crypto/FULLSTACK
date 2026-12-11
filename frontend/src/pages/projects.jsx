import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../components/api";

function Projects() {
    const navigate = useNavigate();

    const role = localStorage.getItem("role");
    const userId = localStorage.getItem("userId");

    const isAdmin = role === "admin";

    const [projects, setProjects] = useState([]);
    const [teams, setTeams] = useState([]);
    const [isTeamLeader, setIsTeamLeader] = useState(false);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [formData, setFormData] = useState({
        projectName: "",
        description: "",
        startDate: "",
        deadline: "",
        teamId: "",
        status: "Not Started"
    });

    const canCreateProject = isAdmin || isTeamLeader;

    // LOAD PROJECTS AND TEAMS
    const loadData = async () => {
        try {
            setLoading(true);

            const [projectRes, teamRes] = await Promise.all([
                API.get("/projects/allProjects"),
                API.get("/teams/allTeams")
            ]);

            const projectData = projectRes.data.data || [];
            const teamData = teamRes.data.data || [];

            setProjects(projectData);
            setTeams(teamData);

            const leader = teamData.some(
                (team) =>
                    String(team.leader?._id || team.leader) === String(userId)
            );

            setIsTeamLeader(leader);

        } catch (error) {
            console.error(error);
            setError(
                error.response?.data?.message || "Unable to load projects"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // HANDLE INPUT
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // CREATE PROJECT
    const handleCreateProject = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (new Date(formData.deadline) < new Date(formData.startDate)) {
            setError("Deadline cannot be before start date");
            return;
        }

        try {
            await API.post("/projects/createProject", formData);

            setMessage("Project created successfully");
            resetForm();
            await loadData();

        } catch (error) {
            setError(
                error.response?.data?.message || "Project creation failed"
            );
        }
    };

    // EDIT PROJECT
    const handleEdit = (project) => {
        setFormData({
            projectName: project.projectName,
            description: project.description,
            startDate: project.startDate.split("T")[0],
            deadline: project.deadline.split("T")[0],
            teamId: project.teamId?._id || "",
            status: project.status
        });

        setEditId(project._id);
        setShowForm(true);
        setMessage("");
        setError("");
    };

    // UPDATE PROJECT
    const handleUpdateProject = async (e) => {
        e.preventDefault();

        if (new Date(formData.deadline) < new Date(formData.startDate)) {
            setError("Deadline cannot be before start date");
            return;
        }

        try {
            await API.patch(`/projects/${editId}`, {
                projectName: formData.projectName,
                description: formData.description,
                startDate: formData.startDate,
                deadline: formData.deadline,
                status: formData.status
            });

            setMessage("Project updated successfully");
            resetForm();
            await loadData();

        } catch (error) {
            setError(
                error.response?.data?.message || "Project update failed"
            );
        }
    };

    // DELETE PROJECT
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this project?")) {
            return;
        }

        try {
            await API.delete(`/projects/${id}`);
            setMessage("Project deleted successfully");
            await loadData();

        } catch (error) {
            setError(
                error.response?.data?.message || "Project deletion failed"
            );
        }
    };

    // RESET FORM
    const resetForm = () => {
        setFormData({
            projectName: "",
            description: "",
            startDate: "",
            deadline: "",
            teamId: "",
            status: "Not Started"
        });

        setEditId(null);
        setShowForm(false);
    };

    // CHECK PROJECT PERMISSION
    const canManageProject = (project) => {
        const leaderId = project.teamId?.leader?._id;

        return isAdmin || String(leaderId) === String(userId);
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">

            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Projects</h1>

                <button
                    onClick={() => navigate("/dashboard")}
                    className="bg-slate-800 text-white px-5 py-2 rounded-lg"
                >
                    Back to Dashboard
                </button>
            </div>

            {/* CREATE PROJECT BUTTON */}
            {canCreateProject && !showForm && (
                <button
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                    className="bg-blue-600 text-white px-5 py-3 rounded-lg mb-6"
                >
                    Create New Project
                </button>
            )}

            {/* PROJECT FORM */}
            {showForm && canCreateProject && (
                <div className="bg-white rounded-xl shadow-md p-7 mb-8 max-w-3xl">

                    <h2 className="text-2xl font-bold mb-6">
                        {editId ? "Update Project" : "Create New Project"}
                    </h2>

                    <form onSubmit={editId ? handleUpdateProject : handleCreateProject}>

                        <label className="block font-medium mb-2">
                            Project Name
                        </label>

                        <input
                            type="text"
                            name="projectName"
                            value={formData.projectName}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg p-3 mb-4"
                        />

                        <label className="block font-medium mb-2">
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            rows="4"
                            className="w-full border rounded-lg p-3 mb-4"
                        />

                        <div className="grid grid-cols-2 gap-4 mb-4">

                            <div>
                                <label className="block mb-2">Start Date</label>
                                <input
                                    type="date"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleChange}
                                    required
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                            <div>
                                <label className="block mb-2">Deadline</label>
                                <input
                                    type="date"
                                    name="deadline"
                                    value={formData.deadline}
                                    onChange={handleChange}
                                    min={formData.startDate || undefined}
                                    required
                                    className="w-full border rounded-lg p-3"
                                />
                            </div>

                        </div>

                        {!editId && (
                            <>
                                <label className="block mb-2">Select Team</label>

                                <select
                                    name="teamId"
                                    value={formData.teamId}
                                    onChange={handleChange}
                                    required
                                    className="w-full border rounded-lg p-3 mb-4"
                                >
                                    <option value="">Select a team</option>

                                    {teams
                                        .filter((team) =>
                                            isAdmin ||
                                            String(team.leader?._id || team.leader) === String(userId)
                                        )
                                        .map((team) => (
                                            <option key={team._id} value={team._id}>
                                                {team.teamName}
                                            </option>
                                        ))}
                                </select>
                            </>
                        )}

                        {editId && (
                            <>
                                <label className="block mb-2">Project Status</label>

                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg p-3 mb-4"
                                >
                                    <option value="Not Started">Not Started</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>
                            </>
                        )}

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-6 py-3 rounded-lg"
                            >
                                {editId ? "Update Project" : "Create Project"}
                            </button>

                            <button
                                type="button"
                                onClick={resetForm}
                                className="bg-gray-400 text-white px-6 py-3 rounded-lg"
                            >
                                Cancel
                            </button>
                        </div>

                    </form>
                </div>
            )}

            {message && (
                <p className="bg-green-100 text-green-700 p-3 rounded mb-5">
                    {message}
                </p>
            )}

            {error && (
                <p className="bg-red-100 text-red-700 p-3 rounded mb-5">
                    {error}
                </p>
            )}

            <h2 className="text-2xl font-bold mb-5">Available Projects</h2>

            {loading && <p>Loading projects...</p>}

            {!loading && projects.length === 0 && (
                <p className="bg-white p-8 rounded shadow">
                    No Projects Found
                </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {projects.map((project) => (

                    <div key={project._id} className="bg-white rounded-xl shadow p-6 border">

                        <h3 className="text-xl font-bold mb-3">
                            {project.projectName}
                        </h3>

                        <p className="text-gray-600 mb-4">
                            {project.description}
                        </p>

                        <p>
                            <strong>Team:</strong> {project.teamId?.teamName}
                        </p>

                        <p>
                            <strong>Team Leader:</strong>{" "}
                            {project.teamId?.leader?.name || "Not available"}
                        </p>

                        <p>
                            <strong>Team Members:</strong>{" "}
                            {project.teamId?.members?.length || 0}
                        </p>

                        <p>
                            <strong>Start Date:</strong>{" "}
                            {new Date(project.startDate).toLocaleDateString()}
                        </p>

                        <p>
                            <strong>Deadline:</strong>{" "}
                            {new Date(project.deadline).toLocaleDateString()}
                        </p>

                        <p>
                            <strong>Status:</strong> {project.status}
                        </p>

                        <div className="mt-4 border-t pt-3">
                            <h4 className="font-semibold mb-2">Team Members</h4>

                            {project.teamId?.members?.map((member) => (
                                <p key={member._id} className="text-sm text-gray-600">
                                    {member.name} ({member.email})
                                </p>
                            ))}
                        </div>

                        {/* ADMIN AND TEAM LEADER ACTIONS */}
                        {canManageProject(project) && (
                            <div className="flex gap-3 mt-5">

                                <button
                                    onClick={() => handleEdit(project)}
                                    className="bg-yellow-500 text-white px-4 py-2 rounded"
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() => handleDelete(project._id)}
                                    className="bg-red-600 text-white px-4 py-2 rounded"
                                >
                                    Delete
                                </button>

                            </div>
                        )}

                    </div>

                ))}

            </div>
        </div>
    );
}

export default Projects;