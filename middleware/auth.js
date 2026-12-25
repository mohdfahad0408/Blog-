const { validateToken } = require("../services/auth");

const checkForAuthCookie=(cookieName)=> (req,res,next)=>{
    const tokenCookieValue=req.cookies[cookieName]
    if(!tokenCookieValue) return next();

    try{
        const userpayload=validateToken(tokenCookieValue)
        req.user=userpayload;
        return next()
    }catch(err){
        return next()
    }

}

module.exports={
    checkForAuthCookie
}