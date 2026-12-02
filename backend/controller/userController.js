const User=require("../models/user")
const bcrypt=require("bcrypt")
const jwt=require("jsonwebtoken")
const dotenv=require("dotenv")
dotenv.config()
const registerUser=async(req,res)=>{
    try{
     const {name,email,password,age}=req.body
    /*if(!name || !email || !password || !age){
           //return res.status(400).json({
                //success:false,
                message:"All fields are required" 
            })
        }*/
        const existinguser=await User.findOne({email})
       
        console.log(existinguser)
        if(existinguser){
            return res.status(409).json({
                success:false,
                message:"Email already exists."
            })

        }
         const hashedpassword=await bcrypt.hash(password,14)
        const data=new User({
            name,email,password:hashedpassword,age
        })
        await data.save()

        res.status(200).json({
            success:true,
            message:"Data stored successfully",
            data:data
        })
        
    }
    catch(error){

        if(error.name==="validationError"){
           return res.status(400).json({
                success:false,
                message:error.message
            })

        }
        if(error.code===11000){
            return res.status(409).json({
                success:false,
                message:"Email exists"
        
            })
        }
        res.status(500).json({
            success:false,
            message:"Registration failed",
            data:error
        })
    }}
    const loginUser=async(req,res)=>{
        try{
            const{email,password}=req.body;
            if(!email || !password){
                return res.status(400).json({
                    success:false,
                    message:"Email and password required"
                })
            }
            const existinguser=await User.findOne({email})
            
            if(!existinguser){
                return res.status(400).json({
                    success:false,
                    message:"No user id found"
                })
            }
            const validpassword=await bcrypt.compare(password,existinguser.password)
            if(!validpassword){
                return res.status(400).json({
                    success:false,
                    message:"Enter correct password"
                })
            }
           const token=jwt.sign({
            id: existinguser._id,
            role:"admin"
           },
           process.env.JWT_SECRET,{
            expiresIn:"1d"
           }
         )
         console.log(token)
    
            res.status(200).json({
                success:true,
                message:"Login success",
                token:token,
                data:{
                    id:existinguser._id,
                    name:existinguser.name,
                    email:existinguser.email,
                    age: existinguser.age,
                }
            })
        }
        catch(error){
            console.log(error)
            res.status(500).json({
                success:false,
                message:error
               
            })
        }}
        const getUsers=async(req,res)=>{
            try{
                const users=await User.find().select("-password")
                res.status(200).json({
                    success:true,
                    message:"data fetched",
                    data:users
                })
            }catch(error){
                res.status(500).json({
                    success:false,
                    message:error.message
                })
            }
        }
    

module.exports={registerUser,loginUser, getUsers}