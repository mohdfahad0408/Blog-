const express=require("express")
const mongoose = require("mongoose")
const cookieParser = require("cookie-parser")
const userRoute=require("./routes/user")
const blogRoute=require("./routes/blog")
const app=express();
const path=require("path")
const ejs = require('ejs');
const Blog=require("./model/blog")
const { checkForAuthCookie } = require("./middleware/auth");
PORT=8000



mongoose.connect('mongodb://127.0.0.1:27017/blogify')
.then(console.log("Mongo Db connected Successful"))
.catch((err)=> console.log("Error While connecting mongodb\n"+err))

app.use(express.urlencoded({extended:false}))
app.use(cookieParser())
app.use(express.static(path.resolve("./public")))
app.use(checkForAuthCookie("token"))

app.set('view engine', 'ejs');
app.set("views",path.resolve("./views"))
console.log(path.resolve("./views"))

app.get("/",async(req,res)=>{
    const allBlogs=await Blog.find({})
        .sort({ createdAt: -1 })
        .populate('createdBy', 'firstName profileImageUrl')

    res.render("home",{
        user:req.user,
        blogs:allBlogs
    })
})

app.use("/blog",blogRoute)

app.use("/user",userRoute)


app.listen(PORT,()=> console.log(`Server running on http://www.localhost:${PORT}/`))