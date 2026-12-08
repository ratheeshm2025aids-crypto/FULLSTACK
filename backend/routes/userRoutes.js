const express=require("express")
const router=express.Router()

const {  getusersbyId, updateduserprofile ,uploadProfilePhoto,
    getProfilePhoto} = require("../controller/userController")
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const upload = require("../middleware/uploadmiddleware");

router.get("/getusersbyId",
    authmiddleware,
    authorizedrole("admin"),
    getusersbyId
)

router.patch("/updateduser",authmiddleware,authorizedrole("admin"),updateduserprofile)
router.post(
  "/upload-profile-photo",
  authmiddleware,
  upload.single("profilePhoto"),
  uploadProfilePhoto
);


router.get(
  "/get-profile-photo",
  authmiddleware,
  getProfilePhoto
);

module.exports=router;