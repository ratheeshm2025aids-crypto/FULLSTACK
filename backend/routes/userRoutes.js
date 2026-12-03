const express=require("express")
const router=express.Router()

const {  getusersbyId } = require("../controller/userController")
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

router.get("/getusersbyId",
    authmiddleware,
    authorizedrole("admin"),
    getusersbyId
)

module.exports=router;