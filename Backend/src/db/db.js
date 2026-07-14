const mongoose=require("mongoose");
async function connectDb() {
  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("db connected")
  }
  catch(err) {
    console.log("Error ",err);
  }
}

module.exports=connectDb