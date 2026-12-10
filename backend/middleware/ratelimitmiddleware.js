const ratelimit=require("express-rate-limit")
const limiter=ratelimit({
    windowMs:15*60*1000,
    limit:5,
    message:{
        success:false,
        message:"Too many req, Try after sometimes"
    },
    standardHeaders:"draft-8",
    legacyHeaders:false
})
module.exports=limiter