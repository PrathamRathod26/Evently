import slugify from "slugify";
import { sql } from "../config/db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

export const getUserBySlug = async (req, res) => {
  const { userSlug } = req.params;
  console.log("Received user slug:", userSlug);

  if (!userSlug) {
    return res.status(400).json({ message: "User slug is required." });
  }

  const parts = userSlug.split("-");
  const userTag = parts.pop();
  const usernameSlug = parts.join("-");

  try {
    const result = await sql`
      SELECT id, username, email FROM users WHERE user_tag = ${userTag}
    `;
    const matchedUser = result.find(
      (user) => slugify(user.username, {lower: true}) === usernameSlug
    );

    if (!matchedUser) {
      return res.status(404).json({ message: "User not found." });
    }
    res.status(200).json({ message: "User found.", user: matchedUser });
    
  } catch (error) {
    console.error("Error fetching user by slug:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const updateUser = async (req, res) => {
  const { userSlug } = req.params;
  const { username, email, password } = req.body;

  console.log("Received user slug:", userSlug, "username:", username, "email:", email);


  if (!userSlug || !username || !email) {
    return res
      .status(400)
      .json({ message: "User slug, username, and email are required." });
  }

  const parts = userSlug.split("-");
  const userTag = parts.pop();
  const usernameSlug = parts.join("-");

  try {
    const result = await sql`
      SELECT * FROM users WHERE user_tag = ${userTag}
    `;

    const matchedUser = result.find(
      (user) => slugify(user.username, {lower: true}) === usernameSlug
    );

    if (!matchedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    const updateResult = await sql`
      UPDATE users 
      SET username = ${username}, email = ${email} 
      WHERE id = ${matchedUser.id}
    `;

    if (password && password.trim() !== "") {
      const hashedPassword = await bcrypt.hash(password, 10);
      const passwordUpdateResult = await sql`
        UPDATE users 
        SET password = ${hashedPassword} 
        WHERE id = ${matchedUser.id}
      `;

      if (passwordUpdateResult.count === 0) {
        return res.status(404).json({ message: "Password update failed." });
      }
    }

    if (updateResult.count === 0) {
      return res.status(404).json({ message: "User update failed." });
    }

    const updatedUser = await sql`
      SELECT * FROM users WHERE id = ${matchedUser.id}
      `;

    const updatedUserData = updatedUser[0];

    const token = jwt.sign({
      id: updatedUserData.id,
      username: updatedUserData.username,
      email: updatedUserData.email,
      user_tag: updatedUserData.user_tag
    }, process.env.JWT_SECRET, {expiresIn: '1h'});
    res
      .status(200)
      .json({
        message: "User updated successfully.",
        user: updatedUserData,
        token,
      });
  } catch (error) {
    console.error("Error updating user by slug:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const deleteUser = async (req, res) => {
  const { userSlug } = req.params;
  console.log("Received user slug:", userSlug);

  if (!userSlug) {
    return res.status(400).json({ message: "User slug is required." });
  }

  const parts = userSlug.split("-");
  const userTag = parts.pop();
  const usernameSlug = parts.join("-");

  try {
    const result = await sql`
      SELECT id, username, email FROM users WHERE user_tag = ${userTag}
    `;

    const matchedUser = result.find(
      (user) => slugify(user.username, {lower: true}) === usernameSlug
    );

    if (!matchedUser) {
      return res.status(404).json({ message: "User not found." });
    } else {
      const deleteResult = await sql`
        DELETE FROM users WHERE id = ${matchedUser.id}
      `;
      if (deleteResult.count === 0) {
        return res.status(404).json({ message: "User deletion failed." });
      }
    }
    res
      .status(200)
      .json({ message: "User deleted successfully.", user: matchedUser });
  } catch (error) {
    console.error("Error fetching user by slug:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};