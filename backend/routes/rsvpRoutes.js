import express from 'express';
import {
  getRsvp,
  submitRsvp,
  getRsvpByUserSlug,
  updateRsvp,
  getRsvpSummary,
  GetEventRsvpByUserSlug,
} from "../controllers/rsvpController.js";
import { authenticateToken, authorizeEventOwner } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/:eventId', authenticateToken, submitRsvp); // done
router.get('/:userSlug/event/:slug', authenticateToken, getRsvp); // organizer // done
router.get("/:slug/summary", authenticateToken, getRsvpSummary); // organizer
router.get('/:userSlug', authenticateToken, getRsvpByUserSlug); // attendee // done
router.get('/:slug/:userSlug', authenticateToken, GetEventRsvpByUserSlug); // done
router.put('/:slug/:userSlug', authenticateToken, updateRsvp); // done

export default router;