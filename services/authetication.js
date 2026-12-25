const JWT = require("jsonwebtoken");

const secret = process.env.JWT_SECRET || "@di7y@";

function createTokenForUser(user) {
  const payload = {
    _id: user._id,
    Email: user.Email,
    FirstName: user.FirstName,
    Role: user.Role,
    ProfileImg: user.ProfileImg,
  };

  return JWT.sign(payload, secret, { expiresIn: "7d" });
}

function validateToken(token) {
  return JWT.verify(token, secret);
}

module.exports = {
  createTokenForUser,
  validateToken,
};
