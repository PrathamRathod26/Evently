import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { sql } from "../config/db.js";
import {
  generateUserSlug,
  validateInput,
  generateRandomTag,
} from "../utils/functions.js";

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      username: user.username,
      user_tag: user.user_tag,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const errors = validateInput({ email, password });

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Email and password are required." });
  }

  try {
    const result = await sql`
      SELECT * FROM users WHERE email = ${email}
    `;
    const user = result[0];

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Credentials." });
    }

    const accessToken = generateAccessToken(user);

    const refreshToken = generateRefreshToken(user.id);

    await sql`
      INSERT INTO refresh_tokens (user_id, token, expires_at)
      VALUES (${user.id}, ${refreshToken}, NOW() + INTERVAL '7 days');
    `;

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "Login successful.",
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.created_at,
        user_tag: user.user_tag,
      },
      userSlug: generateUserSlug(user.username, user.user_tag),
    });
  } catch (error) {
    console.error("Error logging in user:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  const errors = validateInput({ email, password, username });

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ message: "Username, email, and password are required." });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const existingUser = await sql`SELECT * FROM users WHERE email = ${email}`;
    if (existingUser.length > 0) {
      return res.status(409).json({ message: "Email already in use." });
    }

    let user_tag;
    let isUnique = false;
    do {
      user_tag = generateRandomTag();
      const tagCheck =
        await sql`SELECT * FROM users WHERE username = ${username} AND user_tag = ${user_tag}`;
      isUnique = tagCheck.length === 0;
    } while (!isUnique);

    const result = await sql`
      INSERT INTO users (username, email, password, user_tag)
      VALUES (${username}, ${email}, ${hashedPassword}, ${user_tag})
      RETURNING *
    `;

    const user = result[0];

    const accessToken = generateAccessToken(user)

    const refreshToken = generateRefreshToken(user.id);

    await sql`
      INSERT INTO refresh_tokens (user_id, token, expires_at)
      VALUES (${user.id}, ${refreshToken}, NOW() + INTERVAL '7 days');
    `;

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.status(201).json({
      message: "User registered sucessfully.",
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.created_at,
        user_tag: user.user_tag,
      },
      userSlug: generateUserSlug(user.username, user.user_tag),
    });
  } catch (error) {
    console.error("Error registering user:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const logoutUser = async (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
  });
  return res.status(200).json({ message: "Logged out successfully." });
}

export const verifyPassword = async (req, res) => {
  const { password } = req.body;
  const userId = req.user.id;

  if (!password) {
    return res.status(400).json({ message: "Password is required." });
  }

  try {
    const result = await sql`
      SELECT password FROM users WHERE id = ${userId}
    `;
    const isMatch = await bcrypt.compare(password, result[0].password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password." });
    }

    return res.status(200).json({ message: "Password verified successfully." });
  } catch (error) {
    console.error("Error verifying password:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const refreshAccessToken = async (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return res.status(401).json({ message: "refresh token missing." });
  }

  try {
    const payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

    const result = await sql`
      SELECT * FROM refresh_tokens WHERE token = ${token} and user_id = ${payload.id}
    `;

    if (result.length === 0) {
      return res
        .status(403)
        .json({ message: "Invalid refresh not found or expired." });
    }

    const user = result[0];
    const accessToken = generateAccessToken({
      id: user.user_id,
      email: payload.email,
      username: payload.username,
      user_tag: payload.user_tag,
    });

    return res.status(200).json({
      message: "Access token refreshed successfully.",
      accessToken,
    });
  } catch (error) {
    console.error("Error refreshing access token:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};
