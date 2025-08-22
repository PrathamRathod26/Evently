import React, { useEffect, useRef, useState } from "react";
import AuthModal from "../../components/AuthModal";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import {
  Box,
  Button,
  Paper,
  TextField,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  GoogleMap,
  useJsApiLoader,
  Autocomplete,
} from "@react-google-maps/api";
import { fetchWithAuth } from "../../utils/fetchWithAuth";

const initialData = {
  eventName: "",
  eventDate: dayjs().add(1, "hour"),
  eventType: "public",
  description: [
    {
      insert:
        "You're invited to an unforgettable evening of celebration and joy!\n",
      attributes: { bold: true },
    },
    {
      insert:
        "Join us for the grand opening of the new community park, featuring live music, food stalls, games, and a spectacular fireworks show.\n\n",
    },
    { insert: "Event Highlights:\n", attributes: { underline: true } },
    {
      insert:
        "• Live performances by local artists\n• Fun activities for kids and families\n• Variety of delicious food vendors\n• Fireworks at 9:00 PM sharp\n\n",
    },
    {
      insert:
        "Don't forget to bring your picnic blankets and chairs. Entry is free, and all are welcome!\n",
    },
    {
      insert: "We can't wait to celebrate with you!\n",
      attributes: { italic: true },
    },
  ],
  locationName: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  banner: null,
};

const containerStyle = {
  height: "300px",
};

const center = {
  lat: -3.745,
  lng: -38.523,
};

const libraries = ["places", "marker"];

const CreateEvent = () => {
  const userId = localStorage.getItem("userId");

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState(false);

  const quillRef = useRef(null);
  const editorRef = useRef(null);
  const navigate = useNavigate();


  const [formData, setFormData] = useState({ ...initialData });
  const [bannerPreview, setBannerPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const autocompleteRef = useRef(null);
  const [mapZoom, setMapZoom] = useState(7);
  const markerRef = useRef(null);
  const [mapCenter, setMapCenter] = useState(center);
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAP_API_KEY,
    libraries,
  });


  const [map, setMap] = useState(null);

  const onLoad = React.useCallback(function callback(map) {
    const bounds = new window.google.maps.LatLngBounds(center);
    map.fitBounds(bounds);

    const marker = new google.maps.marker.AdvancedMarkerElement({
      map,
      position: center,
      title: "Event Location",
    });
    markerRef.current = marker;
    setMap(map);
  }, []);

  const onUnmount = React.useCallback(function callback(map) {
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
  

  if (!userId) {
    toast.error("You must be logged in to create an event.");
    return null;
  }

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

    quill.setContents(initialData.description);
    quillRef.current = quill;

    quill.on("text-change", () => {
      const delta = quill.getContents();
      setFormData((prev) => ({ ...prev, description: delta }));
    });
  }, []);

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

    if (!formData.banner) {
      toast.error("Please upload a banner image for the event.");
      setLoading(false);
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("event_name", formData.eventName);
    formDataToSend.append("event_type", formData.eventType);
    formDataToSend.append("event_date", formData.eventDate);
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
      const response = await fetchWithAuth("http://localhost:5001/api/events", {
        method: "POST",
        body: formDataToSend,
      });
      const reslut = await response.json();

      if (!response.ok) {
        toast.error(
          reslut.message || "Failed to create event. Please try again."
        );
        setLoading(false);
        return;
      }

      const { event, slug, userSlug } = reslut;

      if (!event || !slug || !userSlug) {
        toast.error("Could not create event. Please try again.");
        setLoading(false);
        return;
      }

      toast.success("Event created successfully!");
      navigate(`/${userSlug}/my-events/${slug}`);
    } catch (error) {
      toast.error("Failed to create event. Please try again.");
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
        Create Event
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Event Banner <span style={{ color: "red"}}>*</span>
          </Typography>
          <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
            <Button
              variant="outlined"
              component="label"
              sx={{ borderColor: "#533B78", color: "#533B78" }}
            >
              {formData.banner ? "Change Banner" : "Upload Banner"}
              <input
                type="file"
                hidden
                name="banner"
                accept="image/*"
                onChange={handleBannerChange}
              />
            </Button>
            {!formData.banner && (
              <Typography variant="caption" color="error">
                * Event banner is required.
              </Typography>
            )}
          </Box>
          {bannerPreview && (
            <Box mt={2}>
              <Typography variant="subtitle2">Preview:</Typography>
              <img
                src={bannerPreview}
                alt="Banner Preview"
                style={{ maxWidth: "100%", height: "auto", borderRadius: 8 }}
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

          <Box
            sx={{
              display: "flex",
              gap: 2,
              mt: 2,
              flexWrap: "wrap",
              flexDirection: { xs: "column", sm: "row" },
            }}
          >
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
                backgroundColor: "#f5f5f5",
                borderRadius: 1,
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
          <Box
            display="flex"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={2}
            flexDirection={{ xs: "column", sm: "column", md: "row" }}
            mt={1}
          >
            <TextField
              name="city"
              label="City"
              value={formData.city}
              onChange={handleChange}
            />
            <TextField
              name="state"
              label="State"
              value={formData.state}
              onChange={handleChange}
            />
            <TextField
              name="pincode"
              label="Pincode"
              value={formData.pincode}
              onChange={handleChange}
            />
          </Box>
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
              Creating...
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
              Create
            </Button>
          )}
        </Box>
      </form>
      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={(token) => {
          localStorage.setItem("token", token);
          setShowAuthModal(false);
          if (pendingSubmit) {
            handleSubmit(new Event("submit"));
          }
        }}
      />
    </Box>
  );
};

export default CreateEvent;
