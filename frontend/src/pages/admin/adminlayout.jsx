import { Link, Outlet } from "react-router-dom";

function AdminLayout() {

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Admin Navigation */}
            <nav className="bg-slate-900 text-white px-8 py-5 shadow-md">

                <div className="flex justify-between items-center">

                    <h1 className="text-2xl font-bold">
                        Admin Panel
                    </h1>

                    <div className="flex gap-8 items-center">

                        <Link
                            to="/admin/admindashboard"
                            className="hover:text-blue-300"
                        >
                            Dashboard
                        </Link>

                        <Link
                            to="/admin/settings"
                            className="hover:text-blue-300"
                        >
                            Settings
                        </Link>

                        <Link
                            to="/admin/userdetails"
                            className="hover:text-blue-300"
                        >
                            User Details
                        </Link>

                    </div>

                </div>

            </nav>

            {/* Child Pages */}
            <main>
                <Outlet />
            </main>

        </div>
    );
}

export default AdminLayout;