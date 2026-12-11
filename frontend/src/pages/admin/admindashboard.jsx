import { useNavigate } from "react-router-dom";

function AdminDashboard() {

    const navigate = useNavigate();

    const cards = [
        {
            title: "Project Management",
            description: "Create projects, assign teams and monitor project progress.",
            button: "Manage Projects",
            path: "/projects"
        },
        {
            title: "Task Management",
            description: "View and manage tasks assigned to your team.",
            button: "View Tasks",
            path: "/task"
        },
        {
            title: "Team Management",
            description: "View teams, update team details and manage team members.",
            button: "Manage Teams",
            path: "/team"
        },
        {
            title: "Clients Management",
            description: "View client details and manage client information.",
            button: "Manage Clients",
            path: "/clients"
        },
        {
            title: "Calendar Management",
            description: "View project deadlines, task due dates and scheduled meetings.",
            button: "View Calendar",
            path: "/calender"
        }
    ];

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Dashboard Header */}
            <div className="bg-white border-b px-8 py-6">

                <h2 className="text-3xl font-bold text-gray-800">
                    Welcome, {localStorage.getItem("role") === "admin" ? "Admin" : "User"}!
                </h2>

                <p className="text-gray-500 mt-2">
                    Manage your projects, tasks, teams, clients and calendar from one place.
                </p>

            </div>

            {/* Dashboard Cards */}
            <div className="p-8">

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl">

                    {cards.map((card, index) => (

                        <div
                            key={index}
                            className="bg-white rounded-xl shadow-md border border-gray-200 p-8 hover:shadow-lg transition"
                        >

                            <div className="mb-5">

                                <h3 className="text-2xl font-semibold text-gray-800">
                                    {card.title}
                                </h3>

                                <p className="text-gray-500 mt-3">
                                    {card.description}
                                </p>

                            </div>

                            <button
                                onClick={() => navigate(card.path)}
                                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                            >
                                {card.button}
                            </button>

                        </div>

                    ))}

                </div>

            </div>

        </div>
    );
}

export default AdminDashboard;