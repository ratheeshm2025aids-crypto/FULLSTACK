const mongoose=require("mongoose")
const userSchema=new mongoose.Schema({
    name:{type:String,
        required:true,
        minlength:[3,"Must be more than 3 char"]
    },
    email:{type:String,
        required:true,
        lowercase:true,
        trim:true
    },
    password:{type:String,
        required:true,
        minlength:[8,"Must be more than length of 8"]

    },
    age:{type:Number,
        required:true},
    role:{
        type:String,
        default:"user"
    },
    profilePhotoKey:{
        type:String,
        default:null
    }   
})
module.exports=mongoose.model("User",userSchema)