import express from 'express';
import {createEvent, getEvents, updateEvent, deleteEvent, getEventsByUser, getEventBySlug} from '../controllers/eventController.js';
import {authenticateToken, authorizeEventOwner} from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

//public routes
router.get("/", getEvents);                     // All events (homepage)
router.get("/:slug", getEventBySlug);           // Public view of event by slug


// authenticated routes
router.post("/", authenticateToken, upload.single("banner"), createEvent);       // Create new event
router.get("/:userSlug/my-events", authenticateToken, getEventsByUser);          // List of events created by logged-in user


// authorized routes
router.get("/:userSlug/my-events/:slug", authenticateToken, authorizeEventOwner, getEventBySlug);  // Owner viewing own event (edit/new page)
router.put("/:id", authenticateToken, upload.single("banner"), updateEvent);  // Update event
router.delete("/:slug", authenticateToken, authorizeEventOwner, deleteEvent);                        // Delete event


export default router;