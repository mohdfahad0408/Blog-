const express=require("express")
const router=express.Router()

const User = require("../model/user")


router.get("/signin",(req,res)=>{
    return res.render("signin")
})

router.get("/signup",(req,res)=>{
    return res.render("signup")
})

router.post("/signin",async(req,res)=>{
    try {
        const {email,password} = req.body
    const token =await User.matchPasswordAndGenerateToken(email,password)
    res.cookie('token',token).redirect("/")
    } catch (error) {
        return res.render("signin",{
            "error":"Incorrect Email or Password"
        })
    }
})

router.get("/logout",(req,res)=>{
    res.clearCookie("token").redirect('/')
})

router.post("/signup",async(req,res)=>{
    const {firstName,email,password} = req.body
    if (!firstName?.trim()) {
        return res.status(400).send("Full name is required")
    }

    await User.create({
        firstName: firstName.trim(),
        email,
        password
    });

    return res.redirect('/')
})

module.exports=router