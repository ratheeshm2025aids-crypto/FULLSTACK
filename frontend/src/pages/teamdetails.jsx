import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../components/api";

function TeamDetails() {

    const { teamId } = useParams();
    const navigate = useNavigate();

    const [team, setTeam] = useState(null);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState("");

    const [loading, setLoading] = useState(true);

    const [editMode, setEditMode] = useState(false);

    const [editData, setEditData] = useState({
        teamName: "",
        description: ""
    });

    const role = localStorage.getItem("role");

    // CHECK WHETHER USER IS ADMIN
    const isAdmin = role === "admin";

    // FETCH TEAM DETAILS
    const fetchTeam = async () => {

        try {

            const response = await API.get(`/teams/${teamId}`);

            setTeam(response.data.data);

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Unable to fetch team"
            );

        } finally {

            setLoading(false);

        }
    };

    // FETCH AVAILABLE USERS
    const fetchUsers = async () => {

        try {

            const response = await API.get(
                `/teams/${teamId}/availableUsers`
            );

            setUsers(response.data.data);

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Unable to fetch users"
            );

        }
    };

    // ADD TEAM MEMBER
    const addMember = async () => {

        if (!selectedUser) {

            alert("Please select a user");

            return;
        }

        try {

            const response = await API.patch(
                `/teams/${teamId}/addMember`,
                {
                    userId: selectedUser
                }
            );

            setTeam(response.data.data);

            setSelectedUser("");

            alert("Member added successfully!");

            fetchUsers();

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Unable to add member"
            );

        }
    };

    // UPDATE TEAM DETAILS
    const updateTeam = async () => {

        if (!editData.teamName.trim() ||
            !editData.description.trim()) {

            alert("Please fill all fields");

            return;
        }

        try {

            const response = await API.put(
                `/teams/${teamId}/update`,
                editData
            );

            setTeam(response.data.data);

            setEditMode(false);

            alert("Team updated successfully!");

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Unable to update team"
            );

        }
    };

    // REMOVE TEAM MEMBER
    const removeMember = async (userId) => {

        const confirmRemove = window.confirm(
            "Are you sure you want to remove this member?"
        );

        if (!confirmRemove) return;

        try {

            const response = await API.delete(
                `/teams/${teamId}/removeMember/${userId}`
            );

            setTeam(response.data.data);

            alert("Member removed successfully!");

            fetchUsers();

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Unable to remove member"
            );

        }
    };

    // DELETE TEAM
    const deleteTeam = async () => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this team?"
        );

        if (!confirmDelete) return;

        try {

            await API.delete(`/teams/${teamId}`);

            alert("Team deleted successfully!");

            navigate("/teams");

        } catch (error) {

            alert(
                error.response?.data?.message ||
                "Unable to delete team"
            );

        }
    };

    // FETCH DATA WHEN PAGE LOADS
    useEffect(() => {

        fetchTeam();

    }, [teamId]);

    if (loading) {

        return (
            <div className="min-h-screen flex justify-center items-center">
                <p className="text-lg">Loading team details...</p>
            </div>
        );
    }

    if (!team) {

        return (
            <div className="p-8">
                <h2 className="text-xl font-bold">
                    Team not found
                </h2>
            </div>
        );
    }

    // CHECK WHETHER LOGGED-IN USER IS TEAM LEADER
    const isLeader =
        String(team.leader?._id) ===
        String(localStorage.getItem("userId"));

    // ADMIN OR TEAM LEADER CAN ADD MEMBERS
    const canManageMembers = isAdmin || isLeader;

    return (

        <div className="min-h-screen bg-gray-100 p-6 md:p-10">

            {/* HEADER */}

            <div className="flex justify-between items-center mb-8">

                <div>

                    <h1 className="text-3xl font-bold text-gray-800">
                        Team Details
                    </h1>

                    <p className="text-gray-500 mt-1">
                        View and manage your team information.
                    </p>

                </div>

                <button
                    onClick={() => navigate("/teams")}
                    className="bg-gray-700 text-white px-5 py-2 rounded-lg hover:bg-gray-800"
                >
                    Back
                </button>

            </div>


            {/* TEAM INFORMATION */}

            <div className="bg-white rounded-xl shadow-md p-6 mb-8">

                <div className="flex justify-between items-center mb-5">

                    <h2 className="text-2xl font-bold text-gray-800">
                        {team.teamName}
                    </h2>

                    {isAdmin && (

                        <div className="flex gap-2">

                            <button
                                onClick={() => {

                                    setEditData({
                                        teamName: team.teamName,
                                        description: team.description
                                    });

                                    setEditMode(true);

                                }}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                            >
                                Edit Team
                            </button>

                            <button
                                onClick={deleteTeam}
                                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                            >
                                Delete Team
                            </button>

                        </div>

                    )}

                </div>


                {/* EDIT TEAM FORM */}

                {isAdmin && editMode && (

                    <div className="bg-gray-50 border rounded-lg p-5 mb-6">

                        <h3 className="text-lg font-semibold mb-4">
                            Edit Team Information
                        </h3>

                        <label className="block font-medium mb-1">
                            Team Name
                        </label>

                        <input
                            type="text"
                            value={editData.teamName}
                            onChange={(e) =>
                                setEditData({
                                    ...editData,
                                    teamName: e.target.value
                                })
                            }
                            className="w-full border p-3 rounded-lg mb-4"
                            placeholder="Enter team name"
                        />

                        <label className="block font-medium mb-1">
                            Description
                        </label>

                        <textarea
                            value={editData.description}
                            onChange={(e) =>
                                setEditData({
                                    ...editData,
                                    description: e.target.value
                                })
                            }
                            className="w-full border p-3 rounded-lg mb-4"
                            placeholder="Enter description"
                            rows="3"
                        />

                        <div className="flex gap-3">

                            <button
                                onClick={updateTeam}
                                className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700"
                            >
                                Save Changes
                            </button>

                            <button
                                onClick={() => setEditMode(false)}
                                className="bg-gray-500 text-white px-5 py-2 rounded-lg hover:bg-gray-600"
                            >
                                Cancel
                            </button>

                        </div>

                    </div>

                )}


                {/* TEAM DESCRIPTION */}

                <p className="text-gray-600 mb-5">
                    {team.description}
                </p>


                {/* TEAM LEADER */}

                <div className="border-t pt-4">

                    <h3 className="font-semibold text-gray-700 mb-2">
                        Team Leader
                    </h3>

                    <p className="text-gray-800">
                        {team.leader?.name}
                    </p>

                    <p className="text-gray-500 text-sm">
                        {team.leader?.email}
                    </p>

                </div>

            </div>


            {/* TEAM MEMBERS */}

            <div className="bg-white rounded-xl shadow-md p-6">

                <div className="flex justify-between items-center mb-6">

                    <div>

                        <h2 className="text-2xl font-bold text-gray-800">
                            Team Members
                        </h2>

                        <p className="text-gray-500 text-sm">
                            Total Members: {team.members.length}
                        </p>

                    </div>


                    {/* ADD MEMBER BUTTON */}

                    {canManageMembers && (

                        <button
                            onClick={fetchUsers}
                            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
                        >
                            + Add Member
                        </button>

                    )}

                </div>


                {/* ADD MEMBER FORM */}

                {canManageMembers && (

                    <div className="flex flex-col sm:flex-row gap-3 mb-6">

                        <select
                            value={selectedUser}
                            onChange={(e) =>
                                setSelectedUser(e.target.value)
                            }
                            className="border p-3 rounded-lg flex-1"
                        >

                            <option value="">
                                Select a user
                            </option>

                            {users.map((user) => (

                                <option
                                    key={user._id}
                                    value={user._id}
                                >
                                    {user.name} - {user.email}
                                </option>

                            ))}

                        </select>

                        <button
                            onClick={addMember}
                            className="bg-green-600 text-white px-5 py-3 rounded-lg hover:bg-green-700"
                        >
                            Add
                        </button>

                    </div>

                )}


                {/* DISPLAY MEMBERS */}

                <div className="space-y-3">

                    {team.members.map((member) => (

                        <div
                            key={member._id}
                            className="border rounded-lg p-4 flex justify-between items-center"
                        >

                            <div>

                                <p className="font-semibold text-gray-800">
                                    {member.name}
                                </p>

                                <p className="text-gray-500 text-sm">
                                    {member.email}
                                </p>

                                {String(member._id) ===
                                    String(team.leader?._id) && (

                                    <span className="text-xs text-blue-600 font-semibold">
                                        Team Leader
                                    </span>

                                )}

                            </div>


                            {/* REMOVE MEMBER BUTTON - ADMIN ONLY */}

                            {isAdmin &&
                                String(member._id) !==
                                String(team.leader?._id) && (

                                <button
                                    onClick={() => removeMember(member._id)}
                                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                                >
                                    Remove
                                </button>

                            )}

                        </div>

                    ))}

                </div>

            </div>

        </div>

    );

}

export default TeamDetails;