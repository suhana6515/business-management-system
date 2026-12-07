import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prisma/lib/prisma.js";

const login = async (req, res) => {
  try {
    const email = req.body.email;
    const password = req.body.password;
    const emailInLowerCase = email.toLowerCase();

    const existingUser = await prisma.admin.findUnique({
      where: {
        email: emailInLowerCase,
      },
    });

    if (!existingUser) {
      return res.status(400).json({ message: "User not found" });
    }
    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password,
    );

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: existingUser.admin_id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    return res.status(200).json({ message: "Login Successful", token });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export default login;
