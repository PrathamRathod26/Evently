import jwt from "jsonwebtoken";
import { generateUserSlug } from "../utils/functions.js";
import { sql } from "../config/db.js";

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Unauthorized. No token provided." });
  }

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid token." });
  }
};

export const authorizeEventOwner = (req, res, next) => {
  const eventSlug = req.params.slug;
  const userId = req.user.id;
  console.log("Authorizing event owner for slug:", eventSlug, "by user ID:", userId);

  sql`
    SELECT created_by FROM events WHERE slug = ${eventSlug}
  `.then((result) => {
    if (result.length === 0) {
      console.error("Event not found for slug:", eventSlug);
      return res.status(404).json({ message: "Event not found." });
    }

    if (result[0].created_by !== userId) {
      return res
        .status(403)
        .json({ message: "You do not have permission to access this event." });
    }

    next();
  }).catch((error) => {
    console.error("Error checking event ownership:", error);
    return res.status(500).json({ message: "Internal server error." });
  });
};

export const authorizeUserSelf = (req, res, next) => {
  const loggedInUser = req.user;
  const { userSlug } = req.params;
  const expectedSlug = generateUserSlug(
    loggedInUser.username,
    loggedInUser.user_tag
  );
  if (expectedSlug !== userSlug.toLowerCase()) {
    console.warn(
      `User slug mismatch: expected ${expectedSlug}, got ${userSlug}`
    );
    return res
      .status(403)
      .json({ message: "Forbidden. You can only access your own account." });
  }
  next();
};
