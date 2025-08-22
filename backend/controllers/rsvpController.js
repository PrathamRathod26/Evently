import { sql } from "../config/db.js";
import slugify from "slugify";
import schedule from "node-schedule";
import sendReminder from "../utils/sendReminder.js";

export const submitRsvp = async (req, res) => {
  const { eventId } = req.params;
  const userId = req.user.id;
  const { response_status, attendee_count, message } = req.body;

  const validStatuses = ["yes", "no", "maybe"];
  if (!validStatuses.includes(response_status)) {
    return res.status(400).json({ message: "Invalid response status" });
  }

  try {
    const existingRsvp = await sql`
      SELECT * FROM rsvps WHERE user_id = ${userId} AND event_id = ${eventId}
    `;

    if (existingRsvp.length > 0) {
      return res.status(400).json({ message: "RSVP already exists" });
    }

    const insertResult = await sql`
      INSERT INTO rsvps (user_id, event_id, response_status, number_of_guests, message)
      VALUES (${userId}, ${eventId}, ${response_status}, ${
      attendee_count || 0
    }, ${message || ""})
      RETURNING *
    `;

    res.status(201).json({
      message: "RSVP submitted successfully",
      rsvp: insertResult[0],
    });

    const eventDetails = await sql`
      SELECT event_name, event_date FROM events WHERE id = ${eventId}
    `;

    const userDetails = await sql`
      SELECT username, email FROM users WHERE id = ${userId}
    `;

    const rsvp = {
      ...insertResult[0],
      ...userDetails[0],
      ...eventDetails[0],
    }

    // const eventDate = new Date(eventDetails[0].event_date);
    // const reminderDate = new Date(eventDate);
    // reminderDate.setHours(reminderDate.getDay() - 1); // 1 day before the event
    // reminderDate.setHours(9,0,0,0); // Set to 9 AM on the same day
    // schedule.scheduleJob(reminderDate, () => {
    //   sendReminder(rsvp);
    // });
    
    const testDate = new Date();
    testDate.setSeconds(testDate.getSeconds() + 5); 

    schedule.scheduleJob(testDate, () => {
      sendReminder(rsvp);
    });

  } catch (error) {
    console.error("Error submitting RSVP:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}; // done

export const getRsvp = async (req, res) => {
  const { userSlug, slug } = req.params;

  try {
    const parts = userSlug.split("-");
    const userTag = parts.pop();
    const slugifiedUsername = parts.join("-");

    const users = await sql`
      SELECT id, username FROM users WHERE user_tag = ${userTag}
    `;
    if (users.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    const userMatch = users.find(
      (u) => slugify(u.username, { lower: true }) === slugifiedUsername
    );
    if (!userMatch) {
      return res.status(404).json({ message: "User not found." });
    }

    const events = await sql`
      SELECT id, slug FROM events
      WHERE slug = ${slug} AND created_by = ${userMatch.id}
    `;
    if (events.length === 0) {
      return res
        .status(404)
        .json({ message: "Event not found for this user." });
    }

    const eventId = events[0].id;

    const rsvps = await sql`
      SELECT
        r.id,
        r.response_status,
        r.number_of_guests,
        r.message,
        r.responded_at,
        u.username AS attendee_name,
        u.email,
        r.event_id
      FROM rsvps r
      JOIN users u ON r.user_id = u.id
      WHERE r.event_id = ${eventId}
    `;

    const event_name = await sql`
      SELECT event_name from events WHERE id = ${eventId}
    `;

    return res.status(200).json({
      message: "RSVPs fetched successfully",
      rsvps: rsvps,
      event: event_name[0],
    })
  } catch (err) {
    console.error("Error fetching RSVPs:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}; // done

export const getRsvpByUserSlug = async (req, res) => {
  const { userSlug } = req.params;
  try {
    const parts = userSlug.split("-");
    const userTag = parts.pop();
    const slugifiedUsername = parts.join("-");

    const users = await sql`
        SELECT id, username FROM users WHERE user_tag = ${userTag}
      `;

    if (users.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    const userMatch = users.find(
      (u) => slugify(u.username, { lower: true }) === slugifiedUsername
    );

    if (!userMatch) {
      return res.status(404).json({ message: "User not found." });
    }


    const result = await sql`
      SELECT 
        events.id AS event_id, 
        events.event_name, 
        events.event_date, 
        events.banner_url,
        events.slug AS event_slug,
        rsvps.response_status, 
        rsvps.number_of_guests, 
        rsvps.message, 
        rsvps.responded_at
      FROM rsvps 
      JOIN events ON rsvps.event_id = events.id
      WHERE rsvps.user_id = ${userMatch.id}
      ORDER BY events.event_date DESC
    `;

    if (result.length === 0) {
      return res
        .status(200)
        .json({ message: "No RSVPs found for this user.", data: [] });
    }

    res.status(200).json({
      message: "RSVPs by user fetched successfully",
      data: result,
    });
  } catch (error) {
    console.error("Error fetching RSVP by user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}; // done

export const updateRsvp = async (req, res) => {
  const { slug, userSlug } = req.params;
  const { response_status, number_of_guests, message } = req.body;
  const validStatuses = ["yes", "no", "maybe"];
  if (!validStatuses.includes(response_status)) {
    return res.status(400).json({ message: "Invalid response status" });
  }

  try {
    const parts = userSlug.split("-");
    const userTag = parts.pop();
    const slugifiedUsername = parts.join("-");

    const users = await sql`
      SELECT id, username FROM users WHERE user_tag = ${userTag}
    `;

    if (users.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }
    const userMatch = users.find(
      (u) => slugify(u.username, { lower: true }) === slugifiedUsername
    );

    if (!userMatch) {
      return res.status(404).json({ message: "User not found." });
    }

    const event = await sql`
      SELECT id FROM events WHERE slug = ${slug}
    `;

    if (event.length === 0) {
      return res.status(404).json({ message: "Event not found." });
    }

    const eventId = event[0].id;

    const existingRsvp = await sql`
      SELECT * FROM rsvps WHERE user_id = ${userMatch.id} AND event_id = ${eventId}
    `;

    if (existingRsvp.length === 0) {
      return res.status(404).json({ message: "RSVP not found." });
    }

    const updateResult = await sql`
  UPDATE rsvps
  SET response_status = ${response_status},
      number_of_guests = ${number_of_guests || 0},
      message = ${message || ""}
  WHERE user_id = ${userMatch.id} AND event_id = ${eventId}
  RETURNING *
`;

    res.status(200).json({
      message: "RSVP updated successfully",
      rsvp: updateResult[0],
    });
  } catch (error) {
    console.error("Error updating RSVP:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}; // done

export const getRsvpSummary = async (req, res) => {
  const { slug } = req.params;


  try {
    const event = await sql`
      SELECT id, created_by FROM events WHERE slug = ${slug};`;

    if (event.length === 0) {
      return res.status(404).json({ message: "Event not found." });
    }

    const eventId = event[0].id;

    const result = await sql`
      SELECT 
        rsvps.response_status, 
        COUNT(*) AS count, 
        SUM(rsvps.number_of_guests) AS total_guests
      FROM rsvps
      JOIN events ON rsvps.event_id = events.id
      WHERE events.id = ${eventId}
      GROUP BY rsvps.response_status
    `;

    const summary = {
      yes: 0,
      no: 0,
      maybe: 0,
      total_guests: 0,
    };

    result.forEach((row) => {
      summary[row.response_status] = Number(row.count);
      summary.total_guests += Number(row.total_guests) || 0;
    });

    res
      .status(200)
      .json({ message: "RSVP summary fetched successfully", data: summary });
  } catch (error) {
    console.error("Error fetching RSVP summary:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}; // done

export const GetEventRsvpByUserSlug = async (req, res) => {
  const { slug, userSlug } = req.params;
  try {
    const parts = userSlug.split("-");
    const userTag = parts.pop();
    const slugifiedUsername = parts.join("-");

    const users = await sql`
      SELECT id, username FROM users WHERE user_tag = ${userTag}
    `;

    if (users.length === 0) {
      return res.status(404).json({ message: "User not found." });
    } else {
    }

    const userMatch = users.find(
      (u) => slugify(u.username, { lower: true }) === slugifiedUsername
    );

    if (!userMatch) {
      return res.status(404).json({ message: "User not found." });
    }

    const events = await sql`
      SELECT id FROM events WHERE slug = ${slug}
    `;

    if (events.length === 0) {
      return res
        .status(404)
        .json({ message: "Event not found for this user." });
    }

    const eventId = events[0].id;
    const rsvp = await sql`
      SELECT * FROM rsvps WHERE user_id = ${userMatch.id} AND event_id = ${eventId}
    `;

    if (rsvp.length === 0) {
      return res
        .status(404)
        .json({ message: "RSVP not found for this event." });
    }
    res
      .status(200)
      .json({ message: "RSVP fetched successfully", rsvp: rsvp[0] });
  } catch (error) {
    console.error("Error fetching RSVP by user slug:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}; // done
