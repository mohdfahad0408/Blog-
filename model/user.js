const { createHmac, randomBytes } = require('node:crypto');
const{createTokenForUser}=require("../services/auth")
const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true
    },
    email: {
        required: true,
        type: String,
        unique: true
    },
    salt: {
        type: String
    },
    password: {
        required: true,
        type: String
    },
    profileImageUrl: {
        type: String,
        default: './images/default.png'
    },
    role: {
        type: String,
        enum: ['USER', 'ADMIN'],
        default: 'USER'
    }
}, {
    timestamps: true
}
)


userSchema.pre("save", function () {
    const user = this;
    if (!user.isModified("password")) return;
    const salt = randomBytes(16).toString();
    const hashedPassword = createHmac('sha256', salt)
        .update(user.password)
        .digest('hex');

    this.salt = salt;
    this.password = hashedPassword
})


userSchema.static('matchPasswordAndGenerateToken',async function(email,password){
    const user=await this.findOne({email});
    if(!user) throw new Error('User not found');
    const salt=user.salt
    const hashedPassword=user.password
    const currhashedPassword=createHmac('sha256', salt)
        .update(password)
        .digest('hex');
    
    if( hashedPassword!==currhashedPassword){
        throw new Error('incorrect Password');
    }

    const token=createTokenForUser(user)

    return token
})


const User = mongoose.model('user', userSchema)

module.exports = User