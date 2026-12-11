import { useEffect, useState } from "react";
import API from "../components/api";

function Clients() {

    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");

    const role = localStorage.getItem("role");
    const isAdmin = role === "admin";

    const [formData, setFormData] = useState({
        clientName: "",
        companyName: "",
        email: "",
        phone: "",
        address: "",
        description: ""
    });

    // GET CLIENTS
    const fetchClients = async () => {
        try {
            const response = await API.get("/clients/allClients");
            setClients(response.data.data || []);
        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Failed to fetch clients");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    // HANDLE INPUT
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // RESET FORM
    const resetForm = () => {
        setFormData({
            clientName: "",
            companyName: "",
            email: "",
            phone: "",
            address: "",
            description: ""
        });

        setEditId(null);
        setShowForm(false);
    };

    // CREATE CLIENT
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editId) {
                await API.patch(`/clients/${editId}`, formData);
                alert("Client updated successfully");
            } else {
                await API.post("/clients/createClient", formData);
                alert("Client added successfully");
            }

            resetForm();
            fetchClients();

        } catch (error) {
            alert(error.response?.data?.message || "Operation failed");
        }
    };

    // EDIT CLIENT
    const handleEdit = (client) => {
        setFormData({
            clientName: client.clientName,
            companyName: client.companyName,
            email: client.email,
            phone: client.phone,
            address: client.address,
            description: client.description || ""
        });

        setEditId(client._id);
        setShowForm(true);
    };

    // DELETE CLIENT
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this client?")) {
            return;
        }

        try {
            await API.delete(`/clients/${id}`);
            alert("Client deleted successfully");
            fetchClients();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to delete client");
        }
    };

    const filteredClients = clients.filter(client =>
        `${client.clientName} ${client.companyName} ${client.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gray-100 p-8">

            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">

                <div>
                    <h2 className="text-3xl font-bold text-gray-800">
                        Clients Management
                    </h2>

                    <p className="text-gray-500 mt-2">
                        Manage and view client information.
                    </p>
                </div>

                {isAdmin && (
                    <button
                        onClick={() => {
                            resetForm();
                            setShowForm(true);
                        }}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                    >
                        + Add Client
                    </button>
                )}

            </div>

            {/* ADD / EDIT FORM */}
            {showForm && isAdmin && (
                <div className="bg-white p-6 rounded-xl shadow-md mb-8">

                    <h3 className="text-xl font-semibold mb-5">
                        {editId ? "Edit Client" : "Add New Client"}
                    </h3>

                    <form onSubmit={handleSubmit}>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            <div>
                                <label className="block mb-2 font-medium">Client Name</label>
                                <input
                                    name="clientName"
                                    value={formData.clientName}
                                    onChange={handleChange}
                                    required
                                    className="w-full border p-3 rounded-lg"
                                    placeholder="Enter client name"
                                />
                            </div>

                            <div>
                                <label className="block mb-2 font-medium">Company Name</label>
                                <input
                                    name="companyName"
                                    value={formData.companyName}
                                    onChange={handleChange}
                                    required
                                    className="w-full border p-3 rounded-lg"
                                    placeholder="Enter company name"
                                />
                            </div>

                            <div>
                                <label className="block mb-2 font-medium">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full border p-3 rounded-lg"
                                    placeholder="Enter email"
                                />
                            </div>

                            <div>
                                <label className="block mb-2 font-medium">Phone</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                    className="w-full border p-3 rounded-lg"
                                    placeholder="Enter phone number"
                                />
                            </div>

                            <div>
                                <label className="block mb-2 font-medium">Address</label>
                                <input
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    required
                                    className="w-full border p-3 rounded-lg"
                                    placeholder="Enter address"
                                />
                            </div>

                            <div>
                                <label className="block mb-2 font-medium">Description</label>
                                <input
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="w-full border p-3 rounded-lg"
                                    placeholder="Enter description"
                                />
                            </div>

                        </div>

                        <div className="flex gap-3 mt-6">

                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                            >
                                {editId ? "Update Client" : "Save Client"}
                            </button>

                            <button
                                type="button"
                                onClick={resetForm}
                                className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600"
                            >
                                Cancel
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* SEARCH */}
            <div className="bg-white p-5 rounded-xl shadow-md mb-6">

                <input
                    type="text"
                    placeholder="Search clients by name, company or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full border p-3 rounded-lg"
                />

            </div>

            {/* CLIENT TABLE */}
            <div className="bg-white rounded-xl shadow-md overflow-x-auto">

                {loading ? (
                    <p className="p-6 text-center">Loading clients...</p>
                ) : filteredClients.length === 0 ? (
                    <p className="p-6 text-center text-gray-500">
                        No clients found.
                    </p>
                ) : (

                    <table className="w-full text-left">

                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-4">S.No</th>
                                <th className="p-4">Client Name</th>
                                <th className="p-4">Company</th>
                                <th className="p-4">Email</th>
                                <th className="p-4">Phone</th>
                                <th className="p-4">Address</th>
                                {isAdmin && <th className="p-4">Actions</th>}
                            </tr>
                        </thead>

                        <tbody>

                            {filteredClients.map((client, index) => (

                                <tr key={client._id} className="border-t hover:bg-gray-50">

                                    <td className="p-4">{index + 1}</td>
                                    <td className="p-4">{client.clientName}</td>
                                    <td className="p-4">{client.companyName}</td>
                                    <td className="p-4">{client.email}</td>
                                    <td className="p-4">{client.phone}</td>
                                    <td className="p-4">{client.address}</td>

                                    {isAdmin && (
                                        <td className="p-4 whitespace-nowrap">

                                            <button
                                                onClick={() => handleEdit(client)}
                                                className="bg-blue-600 text-white px-3 py-2 rounded mr-2"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => handleDelete(client._id)}
                                                className="bg-red-600 text-white px-3 py-2 rounded"
                                            >
                                                Delete
                                            </button>

                                        </td>
                                    )}

                                </tr>

                            ))}

                        </tbody>

                    </table>

                )}

            </div>

        </div>
    );
}

export default Clients;