const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express=require("express")
const cors=require("cors")
const authRoutes=require("./routes/authRoutes")
const userRoutes=require("./routes/userRoutes")
const teamRoutes = require("./routes/teamRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const clientRoutes = require("./routes/clientRoutes");
const connectDB=require("./config/db")
const dotenv=require("dotenv")
dotenv.config()
connectDB()

const errormiddleware=require("./middleware/errorhandlingmiddleware")
const limiter=require("./middleware/ratelimitmiddleware")

const app=express()
const allowedOrigins=["http://localhost:5173","https://fullstack-e4nu.vercel.app"]
const corsOptions={ origin:function(origin,callback){
    if(!origin){
        return callback(null,true)
    }
    if(allowedOrigins.includes(origin)){
        callback(null,true)
    }else{
        callback(new Error("Not allowed by cors"))
    }
},
methods:["GET","PUT","POST","PATCH","DELETE"],allowedHeaders:["Content-Type","Authorization"]};
app.use(cors(corsOptions))
app.use(express.json())

app.use("/api/auth",authRoutes)
app.use("/api/users",userRoutes)

app.use("/api/tasks", taskRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/clients", clientRoutes);

 app.get("/api/get",(req,res)=>{
    res.status(200).json({
        success:true,
        message:"ok success"
    })
})
app.use(errormiddleware)

app.listen(5001,()=>{
    console.log("Server running on port 5001..")
})