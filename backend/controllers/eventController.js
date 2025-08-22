import { sql } from "../config/db.js";
import fs from "fs";

import uploadOnCloudinary from "../utils/cloudinary.js";
import { generateEventSlug } from "../utils/functions.js";
import slugify from "slugify";
import crypto from "crypto";

export const createEvent = async (req, res) => {
  const userId = req.user.id;

  const {
    event_name,
    event_date,
    event_type,
    description,
    location_name,
    address,
    city,
    state,
    pincode,
  } = req.body;

  const shortId = crypto.randomBytes(4).toString("hex");
  const eventSlug = `${slugify(event_name)}-${shortId}`;

  const storedFile = req.file ? `uploads/${req.file.filename}` : null;

  let banner_url = null;

  try {
    if (storedFile) {
      const cloudinaryResponse = await uploadOnCloudinary(storedFile);
      banner_url = cloudinaryResponse ? cloudinaryResponse.url : null;
    }
  } catch (error) {
    console.error("Error processing uploaded file:", error);
    return res.status(500).json({ message: "File processing failed." });
  } finally {
    if (storedFile && fs.existsSync(storedFile)) {
      try {
        fs.unlinkSync(storedFile);
      } catch (error) {
        console.warn("Failed to delete temporary file:", error);
      }
    }
  }

  try {
    const user =
      await sql`SELECT username, user_tag FROM users WHERE id = ${userId}`;
    if (user.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    const { username, user_tag } = user[0];
    const usernameSlug = `${slugify(username)}-${user_tag}`;

    const result = await sql`
      INSERT INTO events (
        event_name, event_date, event_type, description,
        location_name, address, city, state, pincode,
        banner_url, slug, created_by
      ) VALUES (
        ${event_name}, ${event_date}, ${event_type}, ${description},
        ${location_name}, ${address}, ${city}, ${state}, ${pincode},
        ${banner_url}, ${eventSlug}, ${userId}
      ) RETURNING *;
    `;

    const newEvent = result[0];

    return res.status(201).json({
      message: "Event created successfully.",
      event: newEvent,
      slug: eventSlug,
      userSlug: usernameSlug,
      username: username,
    });
  } catch (error) {
    console.error("Error creating event:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}; // done

export const getEvents = async (req, res) => {
  const { search } = req.query;

  try {
    let result;

    if (search) {
      const keywords = search.trim().split(/\s+/);

      const whereClause = keywords.reduce((acc, word, index) => {
        const condition = sql`
          event_name ILIKE ${"%" + word + "%"}
          OR city ILIKE ${"%" + word + "%"}
          OR state ILIKE ${"%" + word + "%"}
          OR users.username ILIKE ${"%" + word + "%"}
        `;
        return index === 0 ? condition : sql`${acc} AND ${condition}`;
      }, sql``);
      

      result = await sql`
        SELECT events.*, users.username, users.user_tag
        FROM events
        JOIN users ON events.created_by = users.id
        WHERE ${whereClause} AND event_date >= NOW()
        ORDER BY event_date ASC
      `;
    } else {
      result = await sql`
        SELECT events.*, users.username, users.user_tag
        FROM events
        JOIN users ON events.created_by = users.id
        ORDER BY event_date ASC
      `;
    }

    if (result.length === 0) {
      console.log("No events found.");
      return res
        .status(200)
        .json({ message: "No events found.", events: result });
    }

    console.log("Events fetched successfully:", result);

    res.status(200).json({ events: result });
  } catch (error) {
    console.error("Error fetching events:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};// done

export const getEventBySlug = async (req, res) => {
  const { slug } = req.params;
  try {
    const event = await sql`
      SELECT events.*, users.username, users.user_tag
      FROM events
      JOIN users ON events.created_by = users.id
      WHERE events.slug = ${slug}
    `;

    if (event.length === 0) {
      return res.status(404).json({ message: "Event not found." });
    }

    res.status(200).json({ event: event[0] });
  } catch (error) {
    console.error("Error fetching event by slug:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}; // done

export const updateEvent = async (req, res) => {
  const eventId = req.params.id;
  const userId = req.user.id;

  const existingEvent = await sql`
  SELECT created_by, banner_url FROM events WHERE id = ${eventId};
`;

  if (existingEvent.length === 0) {
    return res.status(404).json({ message: "Event not found." });
  }

  const creatorId = existingEvent[0].created_by;

  if (creatorId !== userId) {
    return res
      .status(403)
      .json({ message: "You do not have permission to update this event." });
  }

  let banner_url = null;
  const {
    event_name,
    event_date,
    event_type,
    description,
    location_name,
    address,
    city,
    state,
    pincode,
  } = req.body;

  const shortId = crypto.randomBytes(4).toString("hex");
  const eventSlug = generateEventSlug(event_name, shortId);

  if (req.file) {
    try {
      const storedFile = `uploads/${req.file.filename}`;
      const cloudinaryResponse = await uploadOnCloudinary(storedFile);
      banner_url = cloudinaryResponse?.url || null;

      if (fs.existsSync(storedFile)) {
        fs.unlinkSync(storedFile);
      } else {
        console.warn("File not found for deletion:", storedFile);
      }
    } catch (uploadErr) {
      console.error("Cloudinary upload failed:", uploadErr);
      return res.status(500).json({ message: "Banner upload failed" });
    }
  }

  const finalBannerUrl = banner_url || existingEvent[0].banner_url;

  try {
    const result = await sql`
      UPDATE events
      SET
        event_name = ${event_name},
        event_type = ${event_type},
        slug = ${eventSlug},
        event_date = ${event_date},
        description = ${description},
        location_name = ${location_name},
        address = ${address},
        city = ${city},
        state = ${state},
        pincode = ${pincode},
        banner_url = ${finalBannerUrl}
      WHERE id = ${eventId}
      RETURNING *;
    `;

    res.status(200).json({
      message: "Event updated successfully.",
      event: result[0],
      slug: result[0].slug,
      userSlug: req.user.slug,
    });

    if (result.length === 0) {
      return res.status(404).json({
        message:
          "Event not found or you do not have permission to update this event.",
      });
    }
  } catch (error) {
    console.error("Error updating event:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}; // done

export const deleteEvent = async (req, res) => {
  console.log("Delete event request received");
  const eventSlug = req.params.slug;
  const userId = req.user.id;

  const existingEvent = await sql`
    SELECT created_by FROM events WHERE slug = ${eventSlug};
  `;

  if (existingEvent.length === 0) {
    return res.status(404).json({ message: "Event not found." });
  }

  if (existingEvent[0].created_by !== userId) {
    return res
      .status(403)
      .json({ message: "You do not have permission to delete this event." });
  }

  try {
    const result = await sql`
    DELETE FROM events WHERE slug = ${eventSlug}
    RETURNING *;
    `;

    if (result.length === 0) {
      return res.status(404).json({ message: "Event not found." });
    }

    res
      .status(200)
      .json({ message: "Event deleted successfully.", event: result[0] });
  } catch (error) {
    console.error("Error deleting event:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}; // done

export const getEventsByUser = async (req, res) => {
  const userSlug = req.params.userSlug;
  const slugParts = userSlug.split("-");
  const userTag = slugParts.pop();
  const slugifiedUsername = slugParts.join("-");

  try {
    const userResult = await sql`
      SELECT id, username FROM users WHERE user_tag = ${userTag}
    `;

    const userMatch = userResult.find(
      (user) => slugify(user.username, {lower: true}) === slugifiedUsername
    );

    if (!userMatch) {
      return res.status(404).json({ message: "User not found." });
    }

    const result = await sql`
  SELECT 
    e.*, 
    u.username, 
    u.user_tag 
  FROM events e
  JOIN users u ON e.created_by = u.id
  WHERE e.created_by = ${userMatch.id}
  ORDER BY e.event_date ASC;
`;

    if (result.length === 0) {
      return res
        .status(200)
        .json({ events: [], message: "No events found for this user." });
    }

    res.status(200).json({ events: result });
  } catch (error) {
    console.error("Error fetching events by user:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}; // done

export const getEventByEventSlug = async (req, res) => {
  const { slug } = req.params;

  try {
    const event = await sql`
      SELECT * FROM events WHERE slug = ${slug}
    `;

    if (event.length === 0) {
      return res.status(404).json({ message: "Event not found." });
    }

    res.status(200).json({ event: event[0] });
  } catch (error) {
    console.error("Error fetching event by slug:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}; // done