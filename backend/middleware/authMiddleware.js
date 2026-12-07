import jwt from "jsonwebtoken";
import prisma from "../prisma/lib/prisma.js";

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.admin.findUnique({
      where: { admin_id: decoded.id },
      select: {
        admin_id: true,
        email: true,
      },
    });
    if (!user) {
      return res.status(401).json({ message: "User does not exist" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

export default authenticate;
