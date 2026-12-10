import {BrowserRouter, Routes, Route} from "react-router-dom";
import Login from './pages/login';
import Projects from './pages/projects';
import Task from './pages/task';
import Team from "./pages/team";
import Clients from "./pages/clients";
import Dashboard from "./pages/dashboard";
import Calender from "./pages/calender";
import Settings from "./pages/settings";
import Register from "./pages/register";
import AdminLayout from "./pages/admin/adminlayout";
import AdminDashbord from "./pages/admin/admindashboard";
import UserDetail from "./pages/admin/userdetails";
import UserDetails from "./pages/admin/userdetails";
import TeamDetails from "./pages/teamdetails";

function App() {
  return(
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<Login/>}/>
      <Route path="/projects" element={<Projects/>}/>
      <Route path="/tasks" element={<Task/>}/>
      <Route path="/team" element={<Team/>}/>
      <Route path="/clients" element={<Clients/>}/>
      <Route path="/dashboard" element={<Dashboard/>}/>
      <Route path="/calender" element={<Calender/>}/>
      <Route path="/settings" element={<Settings/>}/>
      <Route path="/register" element={<Register/>}/>
      <Route path="/admin" element={<AdminLayout/>}>
      <Route path="admindashboard" element={<AdminDashbord/>}/>
      <Route path="settings" element={<Settings/>}/>
      <Route path="userdetails" element={<UserDetails/>}/>
      </Route>
   <Route path="/teams/:teamId" element={<TeamDetails />} />
      
    </Routes>
    </BrowserRouter>
  );
}

export default App;