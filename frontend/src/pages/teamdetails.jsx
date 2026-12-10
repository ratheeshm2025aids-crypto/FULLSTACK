import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../components/api";

function TeamDetails() {

    const { teamId } = useParams();

    const [team, setTeam] = useState(null);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState("");

    const [loading, setLoading] = useState(true);

    const role = localStorage.getItem("role");

    // FETCH TEAM DETAILS
    const fetchTeam = async () => {
        try {
            const response = await API.get(`/teams/${teamId}`);
            setTeam(response.data.data);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to fetch team");
        } finally {
            setLoading(false);
        }
    };

    // FETCH USERS AVAILABLE TO ADD
    const fetchUsers = async () => {
        try {
            const response = await API.get(
                `/teams/${teamId}/availableUsers`
            );

            setUsers(response.data.data);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchTeam();
    }, [teamId]);

    // ADD MEMBER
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

            alert("Member added successfully!");

            setTeam(response.data.data);
            setSelectedUser("");

            fetchUsers();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to add member"
            );
        }
    };

    if (loading) {
        return <p className="p-6">Loading team...</p>;
    }

    if (!team) {
        return <p className="p-6">Team not found.</p>;
    }

    const isLeader =
        String(team.leader?._id) ===
        String(localStorage.getItem("userId"));

    const canManageMembers =
        role === "admin" || isLeader;

    return (

        <div className="p-8">

            <h1 className="text-3xl font-bold mb-4">
                {team.teamName}
            </h1>

            <p className="text-gray-600 mb-6">
                {team.description}
            </p>

            <h2 className="text-xl font-semibold mb-2">
                Team Leader
            </h2>

            <p className="mb-6">
                {team.leader?.name}
            </p>

            <div className="flex justify-between items-center mb-4">

                <h2 className="text-xl font-semibold">
                    Team Members
                </h2>

                {canManageMembers && (
                    <button
                        onClick={fetchUsers}
                        className="bg-blue-600 text-white px-4 py-2 rounded"
                    >
                        Add Member
                    </button>
                )}

            </div>

            {canManageMembers && users.length > 0 && (

                <div className="flex gap-3 mb-6">

                    <select
                        value={selectedUser}
                        onChange={(e) =>
                            setSelectedUser(e.target.value)
                        }
                        className="border p-2 rounded"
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
                        className="bg-green-600 text-white px-4 py-2 rounded"
                    >
                        Add
                    </button>

                </div>
            )}

            {canManageMembers && users.length === 0 && (
                <p className="text-gray-500 mb-4">
                    No additional users available to add.
                </p>
            )}

            <div className="space-y-3">

                {team.members.map((member) => (

                    <div
                        key={member._id}
                        className="border p-4 rounded-lg"
                    >
                        <p className="font-semibold">
                            {member.name}
                        </p>

                        <p className="text-gray-500">
                            {member.email}
                        </p>

                    </div>

                ))}

            </div>

        </div>
    );
}

export default TeamDetails;