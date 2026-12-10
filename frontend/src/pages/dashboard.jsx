import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import API from "../components/api";


function Dashboard() {
    const location = useLocation();
    const navigate = useNavigate();
    const[userdata, setUserdata] = useState("");
    const[count,setCount]=useState(0);
    const[check,setCheck]=useState(5);
    //function displaydata(){
       // setUserdata(location.state);
        //console.log(userdata)
        useEffect(()=>{
            setUserdata(location.state);
           console.log(count)
             },)
          const checkendpoint=async()=>{
             console.log("Button clicked");
            const response=await API.get("/api/get");
            console.log(response.data)
          }   
        

    return ( 
        <>
            <button onClick={checkendpoint}>button</button>
            <button
    onClick={() => navigate("/tasks")}
    className="bg-blue-600 text-white px-5 py-2 rounded"
>
    Tasks
</button>
        </>
     );
}

export default Dashboard;