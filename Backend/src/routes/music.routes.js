const express=require("express");
const router=express.Router();

const musicController=require("../controllers/music.controller")

const multer=require("multer")

const upload=multer({
  storage:multer.memoryStorage()
});





router.post("/upload",upload.single("music"),musicController.createMusic)

router.post("/album",musicController.createAlbum)


router.get("/",musicController.getAll)
router.get("/album",musicController.getAlbum)
router.get("/album/:albumId",musicController.getAlbumbyId)


module.exports=router