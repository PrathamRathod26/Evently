import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Button,
  CircularProgress,
} from "@mui/material";
import { QuillDeltaToHtmlConverter } from "quill-delta-to-html";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";
import { fetchWithAuth } from "../../utils/fetchWithAuth";

const libraries = ["places", "marker"];

const containerStyle = {
  height: "300px",
};

const center = {
  lat: -3.745,
  lng: -38.523,
};

const MyEvent = () => {
  const { userSlug, slug } = useParams();
  const navigate = useNavigate();

  const [eventData, setEventData] = useState(null);
  const [descriptionHtml, setDescriptionHtml] = useState("");

  const [mapCenter, setMapCenter] = useState(center);
  const [mapZoom, setMapZoom] = useState(15);
  const [map, setMap] = useState(null);
  const markerRef = useRef(null);

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAP_API_KEY,
    libraries: libraries,
  }); // Load Google Maps API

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
        toast.error("Could not find location for the event.");
      }
    });
  }, [eventData]); // geocode when eventData or isLoaded changes

  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.position = mapCenter;
    }
  }, [mapCenter]); // Update marker position when mapCenter changes

  const onLoad = useCallback(
    function callback(map) {
      const marker = new google.maps.marker.AdvancedMarkerElement({
        map: map,
        position: mapCenter,
        title: "Event Location",
      });
      markerRef.current = marker;
      setMap(map);
    },
    [mapCenter,eventData]
  ); // onLoad callback to set map instance

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []); // onUnmount callback to clear map instance

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetchWithAuth(
          `http://localhost:5001/api/events/${userSlug}/my-events/${slug}`
        );

        const data = await response.json();

        if (response.ok) {
          setEventData(data.event);
          const delta = data.event.description;
          const converter = new QuillDeltaToHtmlConverter(delta.ops, {});
          const html = converter.convert();
          setDescriptionHtml(html);
        } else if (response.status === 403) {
          toast.error("Access denied. You are not the event owner.");
          navigate(`/${userSlug}/my-events`);
        } else if (response.status === 404) {
          toast.error("Event not found.");
          navigate(`/${userSlug}/my-events`);
        } else {
          toast.error("Unexpected error:", data.message);
        }
      } catch (error) {
        toast.error("Error fetching event data:");
      }
    };

    fetchEvent();
  }, [userSlug, slug]); // fetch event data

  const handleDeleteEvent = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete this event? This action cannot be undone."
      )
    )
      return;
    console.log("Deleting event:", eventData.slug, "for user:", userSlug);

    try {
      const response = await fetchWithAuth(
        `http://localhost:5001/api/events/${eventData.slug}`,
        { method: "DELETE" }
      );

      if (response.ok) {
        toast.success("Event deleted successfully.");
        setTimeout(() => navigate(`/${userSlug}/my-events`), 1500);
      } else if (response.status === 403) {
        toast.error("Access denied. You are not the event owner.");
        navigate("/");
      } else if (response.status === 404) {
        toast.error("Event not found.");
        navigate("/");
      } else {
        const data = await response.json();
        console.error("Error deleting event:", data.message);
        toast.error("Failed to delete event. Please try again.");
      }
    } catch (error) {
      toast.error("Error deleting event.");
    }
  }; // handleDeleteEvent

  const handleUpdateEvent = () => {
    navigate(`/${userSlug}/my-events/${slug}/edit`);
  }; // handleUpdateEvent

  if (!eventData) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", my: 4, px: 2 }}>
      <Paper elevation={6} sx={{ borderRadius: 2, overflow: "hidden" }}>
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
              sx={{ textAlign: "center" }}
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

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "center",
              gap: 2,
              mt: 4,
            }}
          >
            <Button
              variant="contained"
              sx={{
                textTransform: "none",
                backgroundColor: "#2196f3",
                color: "#fff",
                width: { xs: "100%", sm: "auto" },
                minWidth: 160,
                "&:hover": {
                  backgroundColor: "#1976d2",
                },
              }}
              onClick={() => {
                const shareUrl = `${window.location.origin}/${userSlug}/events/${slug}`;
                navigator.clipboard.writeText(shareUrl);
                toast.info("RSVP Link copied to clipboard.");
              }}
            >
              Share RSVP Link
            </Button>

            <Button
              onClick={handleUpdateEvent}
              variant="contained"
              sx={{
                textTransform: "none",
                backgroundColor: "#4caf50",
                color: "#fff",
                width: { xs: "100%", sm: "auto" },
                minWidth: 160,
                "&:hover": {
                  backgroundColor: "#388e3c",
                },
              }}
            >
              Edit Event
            </Button>

            <Button
              variant="contained"
              sx={{
                textTransform: "none",
                backgroundColor: "#f44336",
                color: "#fff",
                width: { xs: "100%", sm: "auto" },
                minWidth: 160,
                "&:hover": {
                  backgroundColor: "#d32f2f",
                },
              }}
              onClick={handleDeleteEvent}
            >
              Delete Event
            </Button>

            <Button
              variant="contained"
              sx={{
                textTransform: "none",
                backgroundColor: "#7e57c2",
                color: "#fff",
                width: { xs: "100%", sm: "auto" },
                minWidth: 160,
                "&:hover": {
                  backgroundColor: "#5e35b1",
                },
              }}
              onClick={() => navigate(`/${userSlug}/events/${slug}/rsvp`)}
            >
              View Responses
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default MyEvent;
