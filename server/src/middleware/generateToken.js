import jwt from "jsonwebtoken";

const signAccessToken = (userId, role) => {
  console.log(
    "JWT_ACCESS_SECRET:",
    process.env.JWT_ACCESS_SECRET ? "EXISTS" : "MISSING"
  );
  return jwt.sign({ id: userId, role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: "15m",
  });
};

const signRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });
};

export { signAccessToken, signRefreshToken };
