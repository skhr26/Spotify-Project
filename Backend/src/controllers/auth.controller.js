const userModel=require("../models/user.model")

const jwt=require("jsonwebtoken")
const bcrypt=require("bcrypt");

async function registerUser(req,res) {
  const {username,email,password,role="user"}=req.body;

  const isExist=await userModel.findOne({
    $or: [
      {username},
      {email},
    ]
  })

  if(isExist) {
    return res.status(409).json({
      message:"Bhai koi already hai is credential ka !"
    })
  }
  const hash=await bcrypt.hash(password,10);

  const user=await userModel.create({
    username,
    email,
    password:hash,
    role
  })

  const token=jwt.sign({
    id:user._id,
    role
  },process.env.JWT_SECRET)

  res.cookie("token", token, {
   httpOnly: true,
   secure: true, 
   sameSite: 'none' 
 });

  res.status(200).json({
    message:"Created",
    token
  }) 
}

async function loginUser(req,res) {
  const {username,email,password}=req.body;
  // user kya karega ki wo dono mai se koi ek daalega and then we can say ki
  // username or email mai se koi ek bhi match ho jaye to we have to let them acess

  const user=await userModel.findOne({
    $or:[
      {username},
      {email}
    ]
  })

  if(!user) {
    return res.status(403).json({
      message:"invalid credentials",
    })
  }

  const isPassword=await bcrypt.compare(password,user.password)
  if(!isPassword)  {
    return res.status(403).json({
      message:"invalid credentials",
    })
  }

  const token=jwt.sign({
    id:user._id,
    role:user.role,
  },process.env.JWT_SECRET);

  res.cookie("token", token, {
   httpOnly: true,
   secure: true,
   sameSite: 'none'
  });

  res.status(200).json({
    message:"User logged in succesfully!",
    user: {
      id:user._id,
      username:user.username,
      email:user.email,
      role:user.role,
      token
    }
  })
}


async function logout(req,res) {
  res.clearCookie("token");
  res.status(200).json({
    message:"you are logged out successfully!"
  })

}

module.exports={registerUser,loginUser,logout}