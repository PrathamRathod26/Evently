import {
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Modal,
} from "@mui/material";
import DoneTwoToneIcon from "@mui/icons-material/DoneTwoTone";
import QuestionMarkTwoToneIcon from "@mui/icons-material/QuestionMarkTwoTone";
import CloseTwoToneIcon from "@mui/icons-material/CloseTwoTone";
import CircularProgress from "@mui/material/CircularProgress";
import { QuillDeltaToHtmlConverter } from "quill-delta-to-html";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef, useCallback } from "react";

import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";
import { fetchWithAuth } from "../../utils/fetchWithAuth";
import { google, outlook, office365 } from "calendar-link";

const libraries = ["places", "marker"];

const containerStyle = {
  height: "300px",
};

const center = {
  lat: -3.745,
  lng: -38.523,
};

const UpdateRsvp = () => {
  const userSlug = localStorage.getItem("userSlug");
  const { slug } = useParams();
  const navigate = useNavigate();

  const [eventData, setEventData] = useState(null);
  const [descriptionHtml, setDescriptionHtml] = useState("");

  const [initialResponse, setInitialResponse] = useState();
  const [responseStatus, setResponseStatus] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [message, setMessage] = useState("");

  const [open, setOpen] = useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const [openCalendar, setOpenCalendar] = useState(false);
  const handleOpenCalendar = () => {
    setOpenCalendar(true);
  };
  const handleCloseCalendar = () => setOpenCalendar(false);

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAP_API_KEY,
    libraries: libraries,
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
      try {
        const response = await fetchWithAuth(
          `http://localhost:5001/api/events/${slug}`,
          {
            method: "GET",
          }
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
          ("You are not allowed to view this event.");
        } else if (response.status === 404) {
          toast.error("Event not found.");
        } else {
          console.error("Unexpected error:", data.message);
        }
      } catch (error) {
        console.error("Error fetching event data:", error);
      }
    };
    fetchEvent();
  }, [slug]); // for fetching event

  useEffect(() => {
    const fetchRsvp = async () => {
      try {
        const response = await fetchWithAuth(
          `http://localhost:5001/api/rsvps/${slug}/${userSlug}`,
          {
            method: "GET",
          }
        );

        if (response.ok) {
          const result = await response.json();
          if (result.rsvp) {
            setInitialResponse(result.rsvp);
          } else {
            console.warn("RSVP data not found in response.");
          }
        }
      } catch (error) {
        console.error("Error fetching RSVP:", error);
      }
    };
    fetchRsvp();
  }, [slug, userSlug]); // for fetching rsvp

  useEffect(() => {
    if (initialResponse) {
      setResponseStatus(initialResponse.response_status);
      setGuestCount(initialResponse.number_of_guests || "");
      setMessage(initialResponse.message || "");
    }
  }, [initialResponse]);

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

  const handleSubmit = async () => {
    try {
      const response = await fetchWithAuth(
        `http://localhost:5001/api/rsvps/${slug}/${userSlug}`,
        {
          method: "PUT",
          body: JSON.stringify({
            response_status: responseStatus,
            number_of_guests: guestCount,
            message: message || "",
          }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("RSVP updated successfully!");
        setOpen(false);
        navigate(`/${userSlug}/rsvps`);
      } else {
        console.error("Error updating RSVP:", result.message);
        toast.error(`Error updating RSVP: ${result.message}`);
      }
    } catch (error) {
      console.error("Error submitting RSVP:", error);
      toast.error(
        "An error occurred while updating your RSVP. Please try again later."
      );
    }
  };

  if (!eventData) {
    return (
      <Box sx={{ mt: 8, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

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
    <Box sx={{ maxWidth: 800, mx: "auto", mt: 4, px: 2 }}>
      <Paper elevation={3} sx={{ borderRadius: 2, my: 4, overflow: "hidden" }}>
        <Box sx={{ p: 3 }}>
          <Box>
            <Typography
              variant="h4"
              gutterBottom
              sx={{
                fontFamily: "Montserrat",
                fontWeight: 600,
                textAlign: "center",
                fontStyle: "italic",
                color: "#271c39ff",
              }}
            >
              {eventData.event_name}
            </Typography>
            <Typography
              variant="body1"
              gutterBottom
              sx={{ textAlign: "center", color: "#271c39ff" }}
            >
              {new Date(eventData.event_date).toLocaleString("en-US", {
                dateStyle: "full",
                timeStyle: "short",
              })}
            </Typography>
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

      <Paper elevation={3} sx={{ borderRadius: 2, overflow: "hidden", mt: 4 }}>
        <Box
          display="flex"
          flexDirection={{ xs: "column", sm: "row" }}
          gap={2}
          justifyContent="space-between"
          alignItems="center"
          sx={{ px: 5, py: 1 }}
        >
          <Typography
            variant="h6"
            color="textSecondary"
            sx={{ fontWeight: 500 }}
          >
            I WILL BE THERE
          </Typography>
          <Button
            variant="outlined"
            sx={{
              px: 2,
              borderColor: "#533b78",
              color: "#533b78",
              ":hover": {
                borderColor: "#412d5e",
                color: "#412d5e",
              },
            }}
            onClick={handleOpenCalendar}
          >
            <CalendarMonthIcon />
            <Typography variant="body1" sx={{ ml: 1 }}>
              Add to Calendar
            </Typography>
          </Button>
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
                setGuestCount("");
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
                setGuestCount("");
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
                <Typography
                  variant="h6"
                  color="initial"
                  sx={{}}
                  id="rsvp-modal-title"
                >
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
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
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
                disabled={responseStatus === "yes" && !guestCount}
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
  );
};

export default UpdateRsvp;
