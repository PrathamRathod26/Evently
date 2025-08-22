import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Modal,
  CircularProgress,
} from "@mui/material";

import DoneTwoToneIcon from "@mui/icons-material/DoneTwoTone";
import QuestionMarkTwoToneIcon from "@mui/icons-material/QuestionMarkTwoTone";
import CloseTwoToneIcon from "@mui/icons-material/CloseTwoTone";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";

import { QuillDeltaToHtmlConverter } from "quill-delta-to-html";
import { google, outlook, ics, office365 } from "calendar-link";
import { toast } from "react-toastify";
import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";

import AuthModal from "../../components/AuthModal";
import { fetchWithAuth } from "../../utils/fetchWithAuth";

const libraries = ["places", "marker"];

const containerStyle = {
  height: "300px",
};

const center = {
  lat: -3.745,
  lng: -38.523,
};

const EventRsvp = () => {
  const { userSlug, slug } = useParams();
  const navigate = useNavigate();

  const [eventData, setEventData] = useState(null);
  const [descriptionHtml, setDescriptionHtml] = useState("");

  const [loading, setLoading] = useState(true);

  const [responseStatus, setResponseStatus] = useState("");
  const [attendeeCount, setAttendeeCount] = useState("");
  const [message, setMessage] = useState("");

  const [showAuthModal, setShowAuthModal] = useState(false);

  const [open, setOpen] = useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const [openCalendar, setOpenCalendar] = useState(false);
  const handleOpenCalendar = () => {setOpenCalendar(true);}
  const handleCloseCalendar = () => setOpenCalendar(false);

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAP_API_KEY,
    libraries,
  });
  const [mapCenter, setMapCenter] = useState(center);
  const [mapZoom, setMapZoom] = useState(15);
  const [map, setMap] = useState(null);
  const markerRef = useRef(null);

  const onLoad = useCallback(function callback(map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []);

  useEffect(() => {
    const fetchEvent = async () => {
      setLoading(true);
      try {
        const response = await fetchWithAuth(
          `http://localhost:5001/api/events/${slug}`,
          { method: "GET" }
        );
        const data = await response.json();

        if (response.ok) {
          const event = data.event;
          setEventData(event);
          const delta = event.description;
          const converter = new QuillDeltaToHtmlConverter(delta.ops, {});
          const html = converter.convert();
          setDescriptionHtml(html);
        } else if (response.status === 403) {
          toast.error("You are not allowed to view this event.");
        } else if (response.status === 404) {
          toast.error("Event not found.");
        } else {
          console.error("Unexpected error:", data.message);
        }
      } catch (error) {
        console.error("Error fetching event data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [userSlug, slug]);

  useEffect(() => {
    if (!eventData || !isLoaded) return;

    const fullAddress = `${eventData.address}, ${eventData.city}, ${eventData.state} - ${eventData.pincode}`;

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: fullAddress }, (results, status) => {
      if (status === "OK" && results[0]) {
        const location = results[0].geometry.location;
        setMapCenter({
          lat: location.lat(),
          lng: location.lng(),
        });
        setMapZoom(15);
      } else {
        console.error("Geocode failed:", status);
      }
    });
  }, [eventData]);

  if (!eventData) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }


  const handleSubmit = async () => {
    try {
      const rsvpData = {
        response_status: responseStatus,
        attendee_count: attendeeCount,
        message,
      };

      const response = await fetchWithAuth(
        `http://localhost:5001/api/rsvps/${eventData.id}`,
        {
          method: "POST",
          body: JSON.stringify(rsvpData),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("RSVP submitted successfully!");
        handleClose();
        navigate(`/events`);
      } else {
        toast.error("Failed to submit RSVP: " + result.message);
      }
    } catch (error) {
      console.error("Error submitting RSVP:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  const delatToPlainText = (delta) =>
    delta.ops
      .map((op) => (typeof op.insert === "string" ? op.insert : ""))
      .join(``);

  const plainDescription = delatToPlainText(eventData.description)
    .split("\n")
    .slice(0, 3)
    .join("\n");

  const calendarEvent = {
    title: eventData.event_name,
    description: plainDescription,
    start: new Date(eventData.event_date),
    location: `${eventData.location_name}, ${eventData.address}, ${eventData.city}, ${eventData.state} - ${eventData.pincode}`,
  };

  const googlCalendarLink = google(calendarEvent);
  const outlookCalendarLink = outlook(calendarEvent);
  const office365CalendarLink = office365(calendarEvent);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "column", md: "column", lg: "row" },
        gap: 4,
        justifyContent: "space-evenly",
        maxWidth: "1600px",
        mx: "auto",
        px: { xs: 2, sm: 4, md: 6 },
        my: 4,
      }}
    >
      <Box flex={1.9}>
        <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
          <Box sx={{}}>
            <Box>
              <Typography
                variant="h4"
                gutterBottom
                sx={{
                  fontFamily: "Montserrat",
                  fontWeight: 600,
                  textAlign: "center",
                  fontStyle: "italic",
                }}
              >
                {eventData.event_name}
              </Typography>
              <Typography
                variant="body1"
                gutterBottom
                sx={{ textAlign: "center" }}
              >
                {new Date(eventData.event_date).toLocaleString("en-US", {
                  dateStyle: "full",
                  timeStyle: "short",
                })}
              </Typography>
            </Box>

            <Box>
              <Box
                component="img"
                src={eventData.banner_url}
                alt="Event banner"
                sx={{
                  width: "100%",
                  height: { xs: 200, sm: 300, md: 400 },
                  objectFit: "cover",
                  borderRadius: 1,
                  border: "1px solid #ccc",
                  mb: 2,
                }}
              />
            </Box>

            <Box sx={{ border: "1px solid #ccc", borderRadius: 1, p: 2 }}>
              <Box sx={{ height: "300px", mb: 2, width: "100%" }}>
                {isLoaded ? (
                  <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={mapCenter}
                    zoom={mapZoom}
                    onLoad={onLoad}
                    onUnmount={onUnmount}
                    options={{
                      streetViewControl: false,
                      mapTypeControl: false,
                      fullscreenControl: false,
                      cameraControl: false,
                      mapId: "3a6a179b9d4dc4d420f3ffa2",
                    }}
                  >
                    <Marker position={mapCenter} ref={markerRef} />
                    <></>
                  </GoogleMap>
                ) : (
                  <>Failed to load google map</>
                )}
              </Box>
              <Typography variant="body1" gutterBottom>
                <strong>Location:</strong> <br />
                {eventData.location_name}, <br />
                {eventData.address}, {eventData.city},<br />
                {eventData.state} - {eventData.pincode}
              </Typography>
            </Box>

            <Box
              sx={{
                border: "1px solid #ccc",
                borderRadius: 1,
                p: 2,
                backgroundColor: "#fff",
                mt: 2,
              }}
              dangerouslySetInnerHTML={{ __html: descriptionHtml }}
            />
          </Box>
        </Paper>
      </Box>

      <Box flex={1.1} display="flex" flexDirection="column" gap={2}>
        <Paper elevation={3} sx={{ p: 1, borderRadius: 2 }}>
          <Box
            display="flex"
            flexDirection={{ xs: "column", sm: "row" }}
            gap={2}
            justifyContent="space-between"
            alignItems="center"
            sx={{ px: 5, py: 2 }}
          >
            <Typography
              variant="h6"
              color="textSecondary"
              sx={{ fontWeight: 500 }}
            >
              I WILL BE THERE
            </Typography>
            <Button variant="outlined" onClick={handleOpenCalendar}>
              <CalendarMonthIcon />
              <Typography variant="body1" sx={{ ml: 1 }}>
                Add to Calendar
              </Typography>
            </Button>
            <Modal open={openCalendar} onClose={handleCloseCalendar}>
              <Box
                sx={{
                  position: "absolute",
                  top: "40%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  bgcolor: "background.paper",
                  borderRadius: 2,
                  p: 3,
                  display: "flex",
                  flexDirection: "row",
                  gap: 2,
                }}
              >
                <Button
                  component="a"
                  href={googlCalendarLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google
                </Button>
                <Button
                  component="a"
                  href={outlookCalendarLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Outlook
                </Button>
                <Button
                  component="a"
                  href={office365CalendarLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Office365
                </Button>
              </Box>
            </Modal>
          </Box>

          <Box sx={{ p: 2 }}>
            <Box
              display="flex"
              flexDirection="column"
              gap={2}
              justifyContent="center"
              mb={3}
            >
              <Button
                variant={responseStatus === "yes" ? "contained" : "outlined"}
                color="success"
                onClick={() => {
                  setResponseStatus("yes");
                  handleOpen();
                }}
                sx={{ mx: 3, py: 1 }}
              >
                <DoneTwoToneIcon /> Yes
              </Button>
              <Button
                variant={responseStatus === "maybe" ? "contained" : "outlined"}
                color="warning"
                onClick={() => {
                  setResponseStatus("maybe");
                  setAttendeeCount("");
                  setMessage("");
                  handleOpen();
                }}
                sx={{ mx: 3, py: 1 }}
              >
                <QuestionMarkTwoToneIcon /> Maybe
              </Button>
              <Button
                variant={responseStatus === "no" ? "contained" : "outlined"}
                color="error"
                onClick={() => {
                  setResponseStatus("no");
                  setAttendeeCount("");
                  setMessage("");
                  handleOpen();
                }}
                sx={{ mx: 3, py: 1 }}
              >
                <CloseTwoToneIcon /> No
              </Button>
            </Box>

            <Modal
              open={open}
              onClose={handleClose}
              aria-labelledby="rsvp-modal-title"
              aria-describedby="rsvp-modal-response"
            >
              <Box
                sx={{
                  position: "absolute",
                  top: "40%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: { xs: "70%", sm: "70%", md: 600 },
                  bgcolor: "background.paper",
                  boxShadow: 24,
                  p: 4,
                  borderRadius: 3,
                }}
              >
                <Box
                  display="flex"
                  flexDirection="row"
                  gap={2}
                  mb={3}
                  justifyContent={"space-between"}
                >
                  <Typography variant="h6" id="rsvp-modal-title">
                    MY RESPONSE
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      textTransform: "capitalize",
                      color:
                        responseStatus === "yes"
                          ? "green"
                          : responseStatus === "maybe"
                          ? "orange"
                          : "red",
                      fontWeight: 500,
                    }}
                  >
                    {responseStatus}
                  </Typography>
                </Box>

                {responseStatus === "yes" && (
                  <Box id="rsvp-modal-response">
                    <TextField
                      fullWidth
                      type="number"
                      label="Number of people attending"
                      value={attendeeCount}
                      onChange={(e) => setAttendeeCount(e.target.value)}
                      sx={{ mb: 2 }}
                    />
                    <TextField
                      fullWidth
                      multiline
                      rows={4}
                      label="Leave a message (optional)"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      sx={{ mb: 3 }}
                    />
                  </Box>
                )}

                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleSubmit}
                  disabled={responseStatus === "yes" && !attendeeCount}
                  sx={{
                    backgroundColor: "#6C63FF",
                    color: "#fff",
                    textTransform: "none",
                    fontWeight: 600,
                    ":hover": {
                      backgroundColor: "#5848e5",
                    },
                  }}
                >
                  Submit Response
                </Button>
              </Box>
            </Modal>
          </Box>
        </Paper>
        {/* <Paper elevation={3} sx={{ p: 1, borderRadius: 2 }}>
          <Box
            display="flex"
            flexDirection={{ xs: "column", sm: "row" }}
            gap={2}
            justifyContent="space-between"
            alignItems="center"
            sx={{ px: 5, py: 2 }}
          >
            Comments?
          </Box>
        </Paper> */}
      </Box>
      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={(accessToken, returnedUserSlug) => {
          localStorage.setItem("accessToken", accessToken);
          localStorage.setItem("userSlug", returnedUserSlug);
          setShowAuthModal(false);
        }}
      />
    </Box>
  );
};

export default EventRsvp;
