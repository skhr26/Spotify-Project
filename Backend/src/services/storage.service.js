const {ImageKit}=require("@imagekit/nodejs")

const imagekit=new ImageKit({
  privateKey:process.env.PVT_K,
})


async function uploadFile(file) {
  const result=await imagekit.files.upload({
    file:file.buffer.toString("base64"),
    fileName:`${file.orignalname}`,
    folder: "yt-complete-backend/music",
  })
  console.log("url",result);
  return result;
}

module.exports={uploadFile }

