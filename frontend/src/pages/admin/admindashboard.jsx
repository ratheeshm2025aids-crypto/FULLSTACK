import { useNavigate } from "react-router-dom";

function AdminDashboard() {

    const navigate = useNavigate();

    return (

        <div className="min-h-screen bg-gray-100">

            {/* Dashboard Header */}
            <div className="bg-white border-b px-8 py-6">

                <h2 className="text-3xl font-bold text-gray-800">
                    Welcome, Admin!
                </h2>

                <p className="text-gray-500 mt-2">
                    Manage your projects, tasks and teams from one place.
                </p>

            </div>

            {/* Dashboard Cards */}
            <div className="p-8">

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl">

                    {/* PROJECT MANAGEMENT */}
                    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8 hover:shadow-lg transition">

                        <div className="mb-5">

                            <h3 className="text-2xl font-semibold text-gray-800">
                                Project Management
                            </h3>

                            <p className="text-gray-500 mt-3">
                                Create projects, assign teams and monitor project progress.
                            </p>

                        </div>

                        <button
                            onClick={() => navigate("/projects")}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                        >
                            Manage Projects
                        </button>

                    </div>

                    {/* TASK MANAGEMENT */}
                    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8 hover:shadow-lg transition">

                        <div className="mb-5">

                            <h3 className="text-2xl font-semibold text-gray-800">
                                Task Management
                            </h3>

                            <p className="text-gray-500 mt-3">
                                View and manage tasks across the platform.
                            </p>

                        </div>

                        <button
                            onClick={() => navigate("/task")}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                        >
                            View Tasks
                        </button>

                    </div>

                    {/* TEAM MANAGEMENT */}
                    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8 hover:shadow-lg transition">

                        <div className="mb-5">

                            <h3 className="text-2xl font-semibold text-gray-800">
                                Team Management
                            </h3>

                            <p className="text-gray-500 mt-3">
                                View teams, update team details and manage team members.
                            </p>

                        </div>

                        <button
                            onClick={() => navigate("/team")}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                        >
                            Manage Teams
                        </button>

                    </div>

                </div>

            </div>

        </div>

    );
}

export default AdminDashboard;