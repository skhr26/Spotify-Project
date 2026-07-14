require('dotenv').config()
const app=require("./src/app")
const connectDb=require("../Backend/src/db/db")

connectDb();

app.listen(3000,()=> {
  console.log("serverStarted!")
})
