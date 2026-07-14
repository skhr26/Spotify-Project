const express=require('express')
const cookieParser =require('cookie-parser')
const authRoutes=require("./routes/auth.routes")
const app=express();
const musicRoutes=require("./routes/music.routes")
const cors=require("cors");
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: [
    "http://localhost:5173",                     // For local development
    "https://spotify-project-sepia.vercel.app/" //for the deployement process
  ],
  credentials: true
}));



// basically har bar client side ke url mai /api/auth/endpoint karna hoga
app.use("/api/auth",authRoutes);
app.use("/api/music",musicRoutes);


module.exports=app