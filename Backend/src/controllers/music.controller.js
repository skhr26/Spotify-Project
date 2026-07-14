const musicModel=require("../models/music.model");
const albumModel=require("../models/album.model")
const jwt=require("jsonwebtoken")
const {uploadFile}=require("../services/storage.service")

async function createMusic(req,res) {
  const token=req.cookies.token;
  console.log(token)
  if(!token) {
    return res.status(403).json({
      message:"Wrong !",
    })
  }
  try {
    const decoded=jwt.verify(token,process.env.JWT_SECRET)
    console.log(decoded)
  
    if(decoded.role!=="artist") {
      return res.status(403).json({
        message:"You are not an artist",
      })
    }
  
  
  const {title}=req.body;
  const file=req.file;
  console.log(file)
  // creator ne audio file upload kari 
  // to ab wo hame req.file se wo milega and then we have to change it buffer 
  
  //error yhi hai
  const result=await uploadFile(file)
  console.log("music url",result);
  // ab hame ek string milegi
  
  const music=await musicModel.create({
    uri:result.url,
    title,
    artist:decoded.id,
  })

  
  
  return res.status(200).json({
    message:"ho gya uplaod!",
    music: {
      id:music._id,
      artist:music.artist,
      title:music.title,
      // link of the song
      uri:music.uri
    }
  })
}
  catch(err) {
    return res.status(403).json({
      message:"error hai create music mai",
    })
  }



  




}

async function createAlbum(req,res) {
  const token=req.cookies.token;
  console.log(token)
  if(!token) {
    return res.status(403).json({
      message:"Wrong !",
    })
  }
  try {
    const decoded=jwt.verify(token,process.env.JWT_SECRET)
    console.log(decoded)
  
    if(decoded.role!=="artist") {
      return res.status(403).json({
        message:"You are not an artist",
      })
    }
  
  
  const {title,musicIds}=req.body;

  console.log(title,musicIds);
  
  const album=await albumModel.create({
    title,
    artist:decoded.id,
    musics:musicIds,
  })

  console.log("ye rha album",album);
  
  
  return res.status(200).json({
    message:"bn gya album!",
    music: {
      id:album._id,
      artist:album.artist,
      title:album.title,
      // link of the song
      musics:album.musics
    }
  })
}
  catch(err) {
    return res.status(403).json({
      message:"error hai create music mai",
    })
  }



}


async function getAll(req,res) {
  const token=req.cookies.token;
  if(!token) {
    return res.status(403).json({
      message:"Nikal ja yaha se "
    })
  }

  const decoded=jwt.verify(token,process.env.JWT_SECRET);
  if (decoded.role !== "artist" && decoded.role !== "user") {
    return res.status(403).json({
      message:"You are not authorized to seee as you are not a user or an artist!"
    })
}
  const musics=await musicModel.find().populate("artist");

  res.status(200).json({
    message:"ye rhe aapke saare musics!",
    musics
  })
}


async function getAlbumbyId(req,res) {
  const id=req.params.albumId;
  const token=req.cookies.token;
  if(!token) {
    return res.status(403).json({
      message:"Nikal ja yaha se "
    })
  }

  const decoded=jwt.verify(token,process.env.JWT_SECRET);
  if(decoded.role!=="user") {
    return res.status(403).json({
      message:"You are not a user!"
    })
}
  const album=await albumModel.findById(id).populate("artist","username email");

  res.status(200).json({
    message:"ye rhe aapka desired album!",
    album:album
  })
}



async function getAlbum(req,res) {
  const token=req.cookies.token;
  if(!token) {
    return res.status(403).json({
      message:"Nikal ja yaha se "
    })
  }

  const decoded=jwt.verify(token,process.env.JWT_SECRET);
  if(decoded.role!=="user") {
    return res.status(403).json({
      message:"You are not a user!"
    })
}
  const albums=await albumModel.find().populate("artist");

  res.status(200).json({
    message:"all albums!",
    albums
  })
}




module.exports={createMusic,createAlbum,getAll,getAlbum,getAlbumbyId}