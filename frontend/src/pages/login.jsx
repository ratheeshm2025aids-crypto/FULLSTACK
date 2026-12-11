import { useState } from "react";
import { useNavigate,useLocation} from "react-router-dom";
import API from "../components/api";
import {jwtDecode} from "jwt-decode"
function Login() { 
  const location= useLocation();
  const [loginData,setLogindata]=useState({
     email:"",
     password:""
  })
  function handleChange(e) {
  setLogindata({
    ...loginData,
    [e.target.name]: e.target.value
  });
  }
  const navigate=useNavigate();
  const handleSubmit =async(event) => {
    event.preventDefault();
   try{
    const response=await API.post("/auth/login",loginData)
    if(response.data.success===true){
      localStorage.setItem("token", response.data.token);
const decode = jwtDecode(response.data.token);

localStorage.setItem("role", decode.role);
localStorage.setItem("userId", decode.id);

console.log("Decoded token:", decode);
console.log("Saved role:", localStorage.getItem("role"));
console.log("Saved userId:", localStorage.getItem("userId"));

      if (decode.role === "admin") {

    alert("Login success.");

    navigate("/admin/admindashboard", {
        state: response.data.user
    });

} else {

    alert("Login success.");

    navigate("/dashboard", {
        state: response.data.user
    });

}
   
      console.log("Login response:",response.data)
     
    }
   }catch(error){
    console.log(error.response.data)
   }
    
  }
  return(
    <>
    <div className="min-h-screen flex justify-center items-center bg-gray-100 ">
    <form onSubmit={handleSubmit} className="bg-white p-6 w-96 rounded-lg shadow-md ">
       <h2 className="text-2xl font-bold text-center mb-5">
                Login
            </h2>
            <label className="block text-sm font-medium mb-1"> UserName </label>
      <input type="email" required placeholder="Enter your email" name="email" onChange={handleChange}
      className="w-full p-2 mb-4  border rounded"/>
      <label className="block text-sm font-medium mb-1"> Password</label>
      <input type="password" required placeholder="Enter your password" name="password"  onChange={handleChange}
      className="w-full p-2 mb-4 border rounded"/>
      <button type="submit" className="w-full bg-green-400 border rounded hover:bg-green-600 p-2">Submit</button>   
    </form>
    </div>
    </>
  );
}
export default Login;