const express=require("express")
const router=express.Router()
const path = require('path');
const Blog=require("../model/blog")


const multer  = require('multer')
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, path.resolve(`./public/uploads`)); 
  },
  filename(req, file, cb) {
    console.log(file)
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});


router.get("/add-new",(req,res)=>{
    return res.render("addBlog",{
        user:req.user
    })
})

router.post("/",upload.single('coverImage'),async(req,res)=>{
    const{title,body}=req.body
    const blog=await Blog.create({
        body,
        title,
        createdBy:req.user._id,
        coverImageUrl: req.file ? `uploads/${req.file.filename}` : undefined
    })
    return res.redirect(`/blog.${blog._id}`)
})


module.exports=router