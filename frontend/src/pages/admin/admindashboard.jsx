import { useEffect } from "react";
import API from "../../components/api";
import { useState } from "react";

function AdminDashbord() {
    const[userdata,setUserdata]=useState([])
    useEffect(()=>{
        const getUsers=async()=>{
        try{
        const response=await API.get("/api/users/getUsers")
        if(response.data.success===true){
            setUserdata(response.data.data)
        }else{
            console.log(response.data.message)
        }
    }catch(error){
        console.log(error.response.data)
    }}
    getUsers();
    },[])
    
    
    return ( 
        <div>
            Admin Dashboard
        
        
        <table>
          <thead>
            <tr>
            <th>S.No</th>
            <th>User_id</th>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            </tr>
          </thead>
          <tbody>
            {userdata.map((user,index)=>(
            <tr key={user._id}>
                <td>{index+1}</td>
                <td>{user._id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.age}</td>
            </tr>
            ))}
          </tbody>
        </table>
        </div>
     );
}

export default AdminDashbord;