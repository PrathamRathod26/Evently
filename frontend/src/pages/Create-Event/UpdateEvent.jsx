import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Quill from "quill";
import {
  Box,
  Button,
  Grid,
  Paper,
  TextField,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import "quill/dist/quill.snow.css";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { GoogleMap, Marker, useJsApiLoader, Autocomplete } from "@react-google-maps/api";
import { useCallback } from "react";
import { fetchWithAuth } from "../../utils/fetchWithAuth";

const containerStyle = {
  height: "300px",
};

const center = {
  lat: -3.745,
  lng: -38.523,
};

const libraries = ["places", "marker"];

const UpdateEvent = () => {
  const { slug } = useParams();
  const userSlug = localStorage.getItem("userSlug");
  const navigate = useNavigate();

  const editorRef = useRef(null);
  const quillRef = useRef(null);

  const [eventData, setEventData] = useState(null);
  const [isEditorReady, setIsEditorReady] = useState(false);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const autocompleteRef = useRef(null);
  const [mapZoom, setMapZoom] = useState(10);
  const [mapCenter, setMapCenter] = useState(center);
  const markerRef = useRef(null);

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAP_API_KEY,
    libraries,
  });

  const [map, setMap] = useState(null);

  const onLoad = useCallback(function callback(map) {
    const bounds = new window.google.maps.LatLngBounds(center);
    map.fitBounds(bounds);

    const marker = new window.google.maps.Marker({
      position: center,
      map,
      title: "Event Location",
    });

    markerRef.current = marker;
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []);

  function extractCity(place) {
    const city = place.address_components?.find((c) =>
      c.types.includes("locality")
    );
    return city?.long_name || "";
  }

  function extractState(place) {
    const state = place.address_components?.find((c) =>
      c.types.includes("administrative_area_level_1")
    );
    return state?.long_name || "";
  }

  function extractPincode(place) {
    const pin = place.address_components?.find((c) =>
      c.types.includes("postal_code")
    );
    return pin?.long_name || "";
  }

  const [formData, setFormData] = useState({
    eventName: "",
    eventDate: null,
    eventType: "",
    locationName: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    description: null,
    banner: null,
  });

  useEffect(() => {
    console.log("Fetching event data for slug:", slug, "and userSlug:", userSlug);

    const fetchEvent = async () => {
      try {
        const response = await fetchWithAuth(
          `http://localhost:5001/api/events/${userSlug}/my-events/${slug}`,
        );

        const data = await response.json();

        if (response.ok) {
          setEventData(data.event);
        } else if (response.status === 403){
          toast.error("You do not have permission to update this event.");
          navigate(`/${userSlug}/my-events`);
        } else {
          console.error("Error fetching event:", data.message);
        }
      } catch (err) {
        console.error("Network error while fetching event:", err);
      }
    };

    fetchEvent();
  }, [userSlug, slug]);

  useEffect(() => {
    if (eventData) {
      setFormData({
        eventName: eventData.event_name || "",
        eventDate: eventData.event_date ? dayjs(eventData.event_date) : null,
        eventType: eventData.event_type || "",
        locationName: eventData.location_name || "",
        address: eventData.address || "",
        city: eventData.city || "",
        state: eventData.state || "",
        pincode: eventData.pincode || "",
        description: eventData.description || { ops: [] },
        banner: null,
      });

      if (eventData.banner_url) {
        setBannerPreview(eventData.banner_url);
      }
    }
  }, [eventData]);

  useEffect(() => {
    if (!editorRef.current || quillRef.current) return;

    const quill = new Quill(editorRef.current, {
      modules: {
        toolbar: [
          ["bold", "italic", "underline"],
          ["link", "blockquote"],
          [{ list: "ordered" }, { list: "bullet" }],
        ],
      },
      theme: "snow",
    });

    quillRef.current = quill;
    setIsEditorReady(true);

    quill.on("text-change", () => {
      const delta = quill.getContents();
      setFormData((prev) => ({ ...prev, description: delta }));
    });
  }, []);

  useEffect(() => {
    if (isEditorReady && formData.description && quillRef.current) {
      const editor = quillRef.current;
      const currentContent = editor.getContents();

      const isSame =
        JSON.stringify(currentContent) === JSON.stringify(formData.description);

      if (!isSame) {
        editor.setContents(formData.description);
      }
    }
  }, [isEditorReady, formData.description]);

  useEffect(() => {
    if (isLoaded && formData.locationName && map && markerRef.current) {
      const geocoder = new window.google.maps.Geocoder();

      geocoder.geocode(
        { address: formData.locationName },
        (results, status) => {
          if (status === "OK" && results[0]) {
            const location = results[0].geometry.location;
            const newPos = {
              lat: location.lat(),
              lng: location.lng(),
            };

            markerRef.current.setPosition(newPos);
            map.setCenter(newPos);
            setMapCenter(newPos);
            setMapZoom(14);
          } else {
            console.warn("Geocode failed:", status);
          }
        }
      );
    }
  }, [formData.locationName, isLoaded, map]);
  

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, banner: file }));
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const handleDateChange = (newValue) => {
    setFormData((prev) => ({ ...prev, eventDate: newValue }));
  };

  const handleSubmit = async (e) => {
    setLoading(true);
    e.preventDefault();

    const formDataToSend = new FormData();
    formDataToSend.append("event_name", formData.eventName);
    formDataToSend.append("event_date", formData.eventDate);
    formDataToSend.append("event_type", formData.eventType);
    formDataToSend.append(
      "description",
      JSON.stringify(quillRef.current.getContents())
    );
    formDataToSend.append("location_name", formData.locationName);
    formDataToSend.append("address", formData.address);
    formDataToSend.append("city", formData.city);
    formDataToSend.append("state", formData.state);
    formDataToSend.append("pincode", formData.pincode);

    if (formData.banner) {
      formDataToSend.append("banner", formData.banner);
    }

    try {
      const response = await fetchWithAuth(
        `http://localhost:5001/api/events/${eventData.id}`,
        {
          method: "PUT",
          body: formDataToSend,
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Event updated successfully!");
        setLoading(false);
        navigate(`/${userSlug}/my-events/${result.slug}`);
      } else {
        console.error("Update error:", result.message);
        toast.error("Failed to update event.");
      }
    } catch (err) {
      console.error("Network error during update:", err);
      toast.error("Failed to update event. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", my: 4, px: 2 }}>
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
        Update Event
      </Typography>

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Event Banner
          </Typography>
          <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
            <Button variant="outlined" component="label" color="#533B78">
              Change Banner
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleBannerChange}
              />
            </Button>
          </Box>
          {bannerPreview && (
            <Box mt={2}>
              <Typography variant="subtitle2">Preview:</Typography>
              <img
                src={bannerPreview}
                alt="Banner Preview"
                style={{
                  maxWidth: "100%",
                  height: "auto",
                  borderRadius: 8,
                }}
              />
            </Box>
          )}
        </Paper>

        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Event Details
          </Typography>
          <TextField
            fullWidth
            name="eventName"
            label="Event Name"
            value={formData.eventName}
            onChange={handleChange}
            margin="dense"
            required
          />
          <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
            <ToggleButtonGroup
              value={formData.eventType}
              exclusive
              onChange={(e, value) => {
                if (value !== null) {
                  setFormData((prev) => ({ ...prev, eventType: value }));
                }
              }}
              sx={{
                flex: 1,
                borderRadius: 1,
                border: "1px solid #ccc",
                backgroundColor: "#f5f5f5",
              }}
            >
              <ToggleButton
                              value="private"
                              sx={{
                                flex: 1,
                                color: "#533B78",
                                borderColor: "#533B78",
                                "&.Mui-selected": {
                                  backgroundColor: "#533B78",
                                  color: "#fff",
                                  "&:hover": {
                                    backgroundColor: "#432d63",
                                  },
                                },
                              }}
                            >
                              Private
                            </ToggleButton>
                            <ToggleButton
                              value="public"
                              sx={{
                                flex: 1,
                                color: "#533B78",
                                borderColor: "#533B78",
                                "&.Mui-selected": {
                                  backgroundColor: "#533B78",
                                  color: "#fff",
                                  "&:hover": {
                                    backgroundColor: "#432d63",
                                  },
                                },
                              }}
                            >
                              Public
                            </ToggleButton>
            </ToggleButtonGroup>

            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                sx={{ flex: 1 }}
                disablePast
                value={formData.eventDate}
                onChange={handleDateChange}
              />
            </LocalizationProvider>
          </Box>
        </Paper>

        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Event Description
          </Typography>
          <Box
            ref={editorRef}
            sx={{
              backgroundColor: "#fff",
              minHeight: "180px",
              border: "1px solid #ccc",
              p: 2,
              borderRadius: 1,
            }}
          />
        </Paper>

        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Location Details
          </Typography>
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
          {isLoaded && (
            <Autocomplete
              onPlaceChanged={() => {
                const place = autocompleteRef.current.getPlace();
                if (!place.geometry) return;

                const location = place.geometry.location;

                const newCenter = {
                  lat: location.lat(),
                  lng: location.lng(),
                };

                setFormData((prev) => ({
                  ...prev,
                  locationName: place.name,
                  address: place.formatted_address || "",
                  city: extractCity(place),
                  state: extractState(place),
                  pincode: extractPincode(place),
                }));
                setMapCenter(newCenter);
                setMapZoom(14);

                if (markerRef.current) {
                  markerRef.current.position = newCenter;
                }
              }}
              onLoad={(autocomplete) => {
                autocompleteRef.current = autocomplete;
              }}
            >
              <TextField
                fullWidth
                name="locationName"
                label="Location Name"
                value={formData.locationName}
                onChange={handleChange}
                margin="dense"
              />
            </Autocomplete>
          )}
          <TextField
            fullWidth
            name="address"
            label="Address"
            value={formData.address}
            onChange={handleChange}
            margin="dense"
          />
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                name="city"
                label="City"
                value={formData.city}
                onChange={handleChange}
                margin="dense"
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                name="state"
                label="State"
                value={formData.state}
                onChange={handleChange}
                margin="dense"
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                name="pincode"
                label="Pincode"
                value={formData.pincode}
                onChange={handleChange}
                margin="dense"
              />
            </Grid>
          </Grid>
        </Paper>

        <Box textAlign="center" mt={3}>
          {loading ? (
            <Button
              variant="contained"
              color="primary"
              disabled
              sx={{
                background: "#533B78",
                "&:hover": { backgroundColor: "#3b2654" },
              }}
            >
              Updating...
            </Button>
          ) : (
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{
                background: "#533B78",
                "&:hover": { backgroundColor: "#3b2654" },
              }}
            >
              Update
            </Button>
          )}
        </Box>
      </form>
    </Box>
  );
};

export default UpdateEvent;
