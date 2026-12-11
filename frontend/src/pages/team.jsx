import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../components/api";

function Team() {
    const navigate = useNavigate();

    const [teams, setTeams] = useState([]);
    const [teamName, setTeamName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedLeaders, setSelectedLeaders] = useState({});

    // FETCH TEAMS
    const fetchTeams = async () => {
        try {
            const response = await API.get("/teams/allTeams");
            setTeams(response.data.data);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchTeams();
    }, []);

    // CREATE TEAM
    const createTeam = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post("/teams/createTeam", {
                teamName,
                description
            });

            alert("Team created successfully!");

            setTeamName("");
            setDescription("");

            fetchTeams();

        } catch (error) {
            alert(error.response?.data?.message || "Team creation failed");
        }
    };

    // DELETE TEAM
    const deleteTeam = async (teamId) => {
        if (!window.confirm("Are you sure you want to delete this team?")) {
            return;
        }

        try {
            await API.delete(`/teams/${teamId}`);

            alert("Team deleted successfully");
            fetchTeams();

        } catch (error) {
            alert(error.response?.data?.message || "Unable to delete team");
        }
    };
   const changeLeader = async (teamId) => {
    const userId = selectedLeaders[teamId];

    if (!userId) {
        alert("Please select a new team leader");
        return;
    }

    try {
        await API.patch(`/teams/changeLeader/${teamId}`, {
            userId
        });

        alert("Team leader changed successfully!");

        setSelectedLeaders(prev => ({
            ...prev,
            [teamId]: ""
        }));

        fetchTeams();

    } catch (error) {
        alert(error.response?.data?.message || "Unable to change team leader");
    }
};
    return (
        <div className="p-8">

            <h1 className="text-3xl font-bold mb-6">
                Team Management
            </h1>

            {/* CREATE TEAM FORM */}

            <div className="bg-white shadow-md rounded-lg p-6 mb-8">

                <h2 className="text-xl font-semibold mb-4">
                    Create New Team
                </h2>

                <form onSubmit={createTeam}>

                    <label className="block mb-2 font-medium">
                        Team Name
                    </label>

                    <input
                        type="text"
                        placeholder="Enter team name"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        required
                        className="border p-2 w-full rounded mb-4"
                    />

                    <label className="block mb-2 font-medium">
                        Description
                    </label>

                    <textarea
                        placeholder="Enter team description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        className="border p-2 w-full rounded mb-4"
                    />

                    <button
                        type="submit"
                        className="bg-blue-600 text-white px-5 py-2 rounded"
                    >
                        Create Team
                    </button>

                </form>
            </div>

            {/* DISPLAY TEAMS */}

            <h2 className="text-xl font-semibold mb-4">
                Available Teams
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {teams.length === 0 ? (
                    <p>No teams found. Create your first team.</p>
                ) : (

                    teams.map((team) => (

                        <div
                            key={team._id}
                            className="bg-white shadow-md rounded-lg p-5"
                        >

                            <h3 className="text-xl font-bold">
                                {team.teamName}
                            </h3>

                            <p className="text-gray-600 mt-2">
                                {team.description}
                            </p>

                            <p className="mt-3">
                                <strong>Team Leader:</strong>{" "}
                                {team.leader?.name}
                            </p>
                            <div className="mt-4">

    <label className="block font-medium mb-2">
        Change Team Leader
    </label>

    <select
        value={selectedLeaders[team._id] || ""}
        onChange={(e) =>
            setSelectedLeaders(prev => ({
                ...prev,
                [team._id]: e.target.value
            }))
        }
        className="border p-2 rounded w-full"
    >
        <option value="">Select New Team Leader</option>

        {team.members?.map(member => (
            <option
                key={member._id}
                value={member._id}
                disabled={member._id === team.leader?._id}
            >
                {member.name}
            </option>
        ))}

    </select>

    <button
        onClick={() => changeLeader(team._id)}
        className="bg-blue-600 text-white px-4 py-2 rounded mt-3"
    >
        Update Team Leader
    </button>

</div>

                            <p className="mt-1">
                                <strong>Members:</strong>{" "}
                                {team.members?.length || 0}
                            </p>

                            <div className="flex gap-3 mt-5">

                                <button
                                    onClick={() =>
                                        navigate(`/teams/${team._id}`)
                                    }
                                    className="bg-blue-600 text-white px-4 py-2 rounded"
                                >
                                    View Team
                                </button>

                                <button
                                    onClick={() => deleteTeam(team._id)}
                                    className="bg-red-600 text-white px-4 py-2 rounded"
                                >
                                    Delete
                                </button>

                            </div>

                        </div>

                    ))
                )}

            </div>

        </div>
    );
}

export default Team;