import { useNavigate } from "react-router-dom";

function Dashboard() {

    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Navbar */}
            <nav className="bg-slate-800 text-white px-8 py-5 flex justify-between items-center shadow">

                <h1 className="text-2xl font-bold">
                    Dashboard
                </h1>

                <span className="text-sm">
                    User Panel
                </span>

            </nav>

            {/* Main Content */}
            <div className="p-8">

                <h2 className="text-3xl font-bold text-gray-800 mb-2">
                    Welcome!
                </h2>

                <p className="text-gray-500 mb-8">
                    Manage your projects, tasks and teams from one place.
                </p>

                {/* Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl">

                    {/* Projects Card */}
                    <div className="bg-white rounded-xl shadow-md p-7 border border-gray-200">

                        <h3 className="text-xl font-semibold text-gray-800 mb-3">
                            Project Management
                        </h3>

                        <p className="text-gray-500 mb-6">
                            View your team's projects and project details.
                        </p>

                        <button
                            onClick={() => navigate("/projects")}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                        >
                            View Projects
                        </button>

                    </div>

                    {/* Tasks Card */}
                    <div className="bg-white rounded-xl shadow-md p-7 border border-gray-200">

                        <h3 className="text-xl font-semibold text-gray-800 mb-3">
                            Task Management
                        </h3>

                        <p className="text-gray-500 mb-6">
                            View and manage your assigned tasks.
                        </p>

                        <button
                            onClick={() => navigate("/task")}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                        >
                            View Tasks
                        </button>

                    </div>

                    {/* Teams Card */}
                    <div className="bg-white rounded-xl shadow-md p-7 border border-gray-200">

                        <h3 className="text-xl font-semibold text-gray-800 mb-3">
                            Team Management
                        </h3>

                        <p className="text-gray-500 mb-6">
                            View your teams and manage team members.
                        </p>

                        <button
                            onClick={() => navigate("/team")}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                        >
                            View Teams
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Dashboard;