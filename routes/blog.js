const express=require("express")
const router=express.Router()
const path = require('path');
const Blog=require("../model/blog")
const Comment=require("../model/comment")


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

router.get("/my-blogs",async(req,res)=>{
  if (!req.user) return res.redirect('/user/signin')
  const blogs=await Blog.find({createdBy:req.user._id})
    .populate('createdBy', 'firstName profileImageUrl')
    .sort({createdAt:-1})
  return res.render("myBlogs",{
    user:req.user,
    blogs
  })
})

router.get("/:id/edit",async(req,res)=>{
  const blog=await Blog.findById(req.params.id)
  if (!blog) return res.status(404).send("Blog not found")
  return res.render("editBlog",{
    user:req.user,
    blog
  })
})

router.post("/:id/edit",upload.single('coverImage'),async(req,res)=>{
  const {title,body}=req.body
  const updateData={title,body}
  if (req.file) {
    updateData.coverImageUrl=`uploads/${req.file.filename}`
  }
  const blog=await Blog.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })
  if (!blog) return res.status(404).send("Blog not found")
  return res.redirect(`/blog/${blog._id}`)
})

router.get("/:id",async(req,res)=>{
  const blog=await Blog.findById(req.params.id).populate('createdBy', 'firstName profileImageUrl')
  const comments=await Comment.find({blogId:req.params.id})
    .populate('createdBy', 'firstName profileImageUrl')
    .sort({createdAt:-1})
  return res.render("blog",{
    user:req.user,
    blog,
    comments
  })

})

router.post("/comment/:blogId",async(req,res)=>{
  if (!req.user) return res.redirect('/user/signin')

  await Comment.create({
    content:req.body.content,
    blogId:req.params.blogId,
    createdBy:req.user._id
  })
  return res.redirect(`/blog/${req.params.blogId}`)
})

router.post("/",upload.single('coverImage'),async(req,res)=>{
    const{title,body}=req.body
    const blog=await Blog.create({
        body,
        title,
        createdBy:req.user._id,
        coverImageUrl: req.file ? `uploads/${req.file.filename}` : undefined
    })
    return res.redirect(`/blog/${blog._id}`)
})


module.exports=router