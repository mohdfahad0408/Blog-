const jwt=require("jsonwebtoken")
const secret="DCVYD$%^YFr65rfjYHNVGf886@#4fgn;';+-"

const createTokenForUser=(user)=>{
    const payload={
        _id:user._id,
        firstName:user.firstName,
        email:user.email,
        profileImageUrl:user.profileImageUrl,
        role:user.role
    };

    const token=jwt.sign(payload,secret)
    return token;
}

const  validateToken=(token)=>{
    const payload=jwt.verify(token,secret);
    return payload;
}

module.exports={
    createTokenForUser,
    validateToken
}