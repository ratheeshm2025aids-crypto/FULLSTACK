import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div>
      <h1>Admin Dashboard</h1>

      <button
        onClick={() => navigate("/tasks")}
        className="bg-blue-600 text-white px-5 py-2 rounded"
      >
        Tasks
      </button>
    </div>
  );
}

export default AdminDashboard;