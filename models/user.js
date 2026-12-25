const {Schema , model} = require("mongoose")
const { createHmac , randomBytes} = require("crypto");
const { createTokenForUser } = require("../services/authetication");

const UserSchema = new Schema({
    FirstName:  { type: String, required: true },
    Email:      { type: String, required: true, unique: true },
    salt:       { type: String },
    Password:   { type: String, required: true },
    Role:       { type: String, enum: ["USER", "ADMIN"], default: "USER" },
    ProfileImg: { type: String, default: "/images/default.png" }
}, { timestamps: true });

UserSchema.pre("save", async function () {
    const user = this;

    if (!user.isModified("Password")) return;

    const salt = randomBytes(16).toString("hex");
    const hashedPassword = createHmac("sha256", salt)
        .update(user.Password)
        .digest("hex");

    user.salt = salt;
    user.Password = hashedPassword;
    // ✅ just return, no next()
});


UserSchema.static("matchPasswordAndGenerateToken", async function(Email,Password) {
    const user = await this.findOne({ Email });
    
    if(!user) {
       throw new Error("invailid User")
    }
    const salt = user.salt;
    const hashedPassword = user.Password;

    const UserProvidedpass = createHmac("sha256", salt).update(Password).digest("hex");
    if(hashedPassword !== UserProvidedpass ){
        throw new Error("invailid password")
    }
 
    const token = createTokenForUser(user);
    return token;

})
 
const User = model("user", UserSchema);

module.exports = User;