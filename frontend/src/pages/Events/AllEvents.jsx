import { use, useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  CardMedia,
  CircularProgress,
  InputAdornment,
  TextField,
  Stack,
  Pagination,
  PaginationItem,
  Modal,
  Fade,
  Backdrop,
} from "@mui/material";
import { Link } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import DateRangeIcon from "@mui/icons-material/DateRange";

import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers-pro/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

const Events = () => {
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [noResults, setNoResults] = useState(false);

  const [openDateModal, setOpenDateModal] = useState(false);
  const handleOpenDateModal = () => setOpenDateModal(true);
  const handleCloseDateModal = () => setOpenDateModal(false);
  const [showCustomRange, setShowCustomRange] = useState(false);
  const [dateFilter, setDateFilter] = useState("Upcoming");
  const [selectedStartDate, setSelectedStartDate] = useState(
    dayjs().add(1, "minute")
  );
  const [selectedEndDate, setSelectedEndDate] = useState(dayjs().add(1, "day"));

  const [searchResults, setSearchResults] = useState([]);

  const applyDateFilter = () => {
  
  let filtered = [];
  const now = dayjs();

  const sourceEvents = searchResults.length > 0 ? searchResults : allEvents;

  if (dateFilter === "Upcoming") {
    filtered = sourceEvents.filter((event) =>
      dayjs(event.event_date).isAfter(now)
    );
  } else if (dateFilter === "This Week") {
    const start = now.startOf("week");
    const end = now.endOf("week");
    filtered = sourceEvents.filter(
      (event) =>
        dayjs(event.event_date).isAfter(start) &&
        dayjs(event.event_date).isBefore(end)
    );
  } else if (dateFilter === "This Weekend") {
    const start = now.startOf("week").add(5, "day");
    const end = now.startOf("week").add(7, "day");
    filtered = sourceEvents.filter(
      (event) =>
        dayjs(event.event_date).isAfter(start) &&
        dayjs(event.event_date).isBefore(end)
    );
  } else if (dateFilter === "This Month") {
    const start = now.startOf("month");
    const end = now.endOf("month");
    filtered = sourceEvents.filter(
      (event) =>
        dayjs(event.event_date).isAfter(start) &&
        dayjs(event.event_date).isBefore(end)
    );
  } else if (
    dateFilter === "Custom" &&
    selectedStartDate &&
    selectedEndDate
  ) {
    filtered = sourceEvents.filter((event) => {
      const eventDate = dayjs(event.event_date);
      return (
        eventDate.isAfter(selectedStartDate) &&
        eventDate.isBefore(selectedEndDate)
      );
    });
  }

  setFilteredEvents(filtered);
  console.log("Filtered Events:", filtered);
  setOpenDateModal(false);
};

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch("http://localhost:5001/api/events");
        const data = await response.json();

        if (response.ok) {
          setLoading(false);
          setAllEvents(data.events);
          setFilteredEvents(data.events);
          console.log("Fetched Events:", data.events);
        } else {
          console.error("Failed to fetch events:", data);
        }
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    fetchEvents();
  }, []);

  useEffect(() => {
    setPage(1);
  }, []);

  const handleSearch = async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `http://localhost:5001/api/events?search=${encodeURIComponent(
          searchTerm
        )}`
      );
      const data = await response.json();

      if (response.ok) {
        if (data.events.length === 0) {
          setNoResults(true);
          setSearchResults(data.events);
          setFilteredEvents(data.events);
        } else {
          setSearchResults(data.events);
          setFilteredEvents(data.events);
          setNoResults(false);
        }
        setLoading(false);
      } else {
        console.error("Search failed:", response.statusText);
        setLoading(false);
      }
    } catch (error) {
      console.error("Error during search:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress sx={{ color: "#6c63ff" }} />
      </Box>
    );
  }
  const totalPages = Math.ceil(filteredEvents.length / 12);
  const currentPageEvents = filteredEvents.slice((page - 1) * 12, page * 12);

  return (
    <Box sx={{ maxWidth: "1600px", mx: "auto", p: 2 }}>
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
        Events
      </Typography>

      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        mx={{ xs: 1, sm: 4 }}
        my={1}
      >
        <Box
          sx={{
            display: "flex",
            width: "100%",
            alignItems: "center",
            gap: 1,
            mb: 2,
          }}
        >
          <TextField
            variant="outlined"
            fullWidth
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (e.target.value.trim() === "") {
                setFilteredEvents(allEvents);
                setSearchResults(allEvents);
                setNoResults(false);
              }
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button
            variant="contained"
            onClick={() => {
              setPage(1);
              handleSearch();
            }}
            sx={{
              minWidth: "48px",
              backgroundColor: "#533b78",
              color: "white",
              "&:hover": {
                backgroundColor: "#412d5e",
              },
            }}
          >
            <Typography
              variant="button"
              sx={{ display: { xs: "none", sm: "inline" }, p: 1.2 }}
            >
              Search
            </Typography>
            <SearchIcon />
          </Button>
          <Button
            variant="outlined"
            onClick={handleOpenDateModal}
            sx={{
              minWidth: "48px",
              padding: 0.5,
              paddingX: { xs: "none", sm: 2 },
              backgroundColor: "#ffffff",
              borderColor: "#533b78",
              color: "#533b78",
              "&:hover": {
                backgroundColor: "#f0f0f0",
                borderColor: "#412d5e",
              },
            }}
          >
            <Typography
              variant="button"
              sx={{ display: { xs: "none", sm: "inline" }, p: 1.2 }}
            >
              Date
            </Typography>
            <DateRangeIcon />
          </Button>
          <Modal
            open={openDateModal}
            onClose={handleCloseDateModal}
            closeAfterTransition
            slots={{ backdrop: Backdrop }}
            slotProps={{
              backdrop: {
                timeout: 500,
              },
            }}
          >
            <Fade in={openDateModal}>
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  bgcolor: "background.paper",
                  boxShadow: 6,
                  p: 3,
                  borderRadius: 3,
                  width: { xs: "90%", sm: "300px" },
                  maxHeight: "90vh",
                  overflowY: "auto",
                }}
              >
                <Typography
                  variant="h6"
                  fontWeight={600}
                  textAlign="center"
                  mb={2}
                  sx={{ color: "primary.main" }}
                >
                  Filter Events by Date
                </Typography>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1,
                    justifyContent: "space-evenly",
                    my: 2,
                  }}
                >
                  {["Upcoming", "This Week", "This Weekend", "This Month"].map(
                    (label) => (
                      <Button
                        key={label}
                        variant={
                          dateFilter === label ? "contained" : "outlined"
                        }
                        size="small"
                        onClick={() => {
                          setDateFilter(label);
                          setShowCustomRange(false);
                        }}
                        sx={{
                          borderRadius: 5,
                          px: 2,
                          textTransform: "none",
                          fontWeight: 500,
                          fontSize: "0.875rem",
                          width: "100%",
                        }}
                      >
                        {label}
                      </Button>
                    )
                  )}
                  <Button
                    variant={dateFilter === "Custom" ? "contained" : "outlined"}
                    size="small"
                    onClick={() => {
                      setDateFilter("Custom");
                      setShowCustomRange(true);
                    }}
                    sx={{
                      borderRadius: 5,
                      px: 2,
                      textTransform: "none",
                      fontWeight: 500,
                      fontSize: "0.875rem",
                      width: "100%",
                    }}
                  >
                    Custom Range
                  </Button>
                </Box>

                {/* Custom Range Picker */}
                {showCustomRange && (
                  <Box
                    mt={3}
                    sx={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                    }}
                  >
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DateTimePicker
                        label="Start Date & Time"
                        disablePast
                        value={selectedStartDate}
                        sx={{
                          width: "100%",
                          "& .MuiTextField-root": {
                            mb: 2,
                          },
                        }}
                        onChange={(newValue) => {
                          setSelectedStartDate(newValue);
                        }}
                      />
                      <DateTimePicker
                        label="End Date & Time"
                        disablePast
                        value={selectedEndDate}
                        sx={{
                          width: "100%",
                          "& .MuiTextField-root": {
                            mb: 2,
                          },
                        }}
                        onChange={(newValue) => {
                          setSelectedEndDate(newValue);
                        }}
                      />
                    </LocalizationProvider>
                  </Box>
                )}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mt: 3,
                  }}
                >
                  <Button variant="contained" color="error">
                    Cancle
                  </Button>
                  <Button
                    variant="contained"
                    color="success"
                    onClick={applyDateFilter}
                  >
                    Apply
                  </Button>
                </Box>
              </Box>
            </Fade>
          </Modal>
        </Box>
      </Box>
      {/*
        add a message when no results are found
      */}
      <Box>
        {searchTerm.trim() && noResults && (
          <Typography
            variant="h6"
            color="textDisabled"
            textAlign={"center"}
            mb={2}
          >
            no events found for "{searchTerm}", showing all events...
          </Typography>
        )}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            gap: 2,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          {currentPageEvents.map((event) => {
            const userSlug = `${event.username
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")}-${event.user_tag}`;

            return (
              <Box key={event.id}>
                <Link
                  to={`/${userSlug}/events/${event.slug}`}
                  style={{ textDecoration: "none", width: "100%" }}
                >
                  <Card
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      width: { xs: "300px", sm: "400px" },
                      height: { xs: "auto", sm: "380px" },
                      boxShadow: 2,
                      borderRadius: 2,
                      overflow: "hidden",
                      gap: 2,
                      ":hover": { boxShadow: 4 },
                    }}
                  >
                    {event.banner_url && (
                      <CardMedia
                        component="img"
                        image={event.banner_url}
                        alt="Event banner"
                        sx={{
                          width: "100%",
                          height: { xs: 170, sm: 220 },
                          objectFit: "cover",
                        }}
                      />
                    )}

                    <Box
                      sx={{
                        flex: 1,
                        flexDirection: "column",
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      <CardContent>
                        <Typography
                          variant="h6"
                          color="#533b78"
                          fontWeight={600}
                          gutterBottom
                        >
                          {event.event_name}
                        </Typography>

                        <Typography variant="body2" gutterBottom>
                          <strong>Date & Time:</strong>{" "}
                          {new Date(event.event_date).toLocaleString()}
                        </Typography>

                        <Typography variant="body2" gutterBottom>
                          <strong>Location:</strong> {event.city}, {event.state}
                        </Typography>
                      </CardContent>
                    </Box>
                  </Card>
                </Link>
              </Box>
            );
          })}
        </Box>
      </Box>
      <Stack spacing={2} alignItems="center" mt={4}>
        <Pagination
          count={totalPages}
          page={page}
          onChange={(e, value) => setPage(value)}
          renderItem={(item) => {
            return (
              <PaginationItem
                slots={{
                  previous: ArrowBackIcon,
                  next: ArrowForwardIcon,
                }}
                {...item}
              />
            );
          }}
        />
      </Stack>
    </Box>
  );
};

export default Events;
