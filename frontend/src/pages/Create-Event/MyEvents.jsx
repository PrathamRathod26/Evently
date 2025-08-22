import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  CardMedia,
  CircularProgress,
  TextField,
  InputAdornment,
  Stack,
  Pagination,
  PaginationItem,
} from "@mui/material";
import { useNavigate, Link } from "react-router-dom";
import DoneIcon from "@mui/icons-material/Done";
import CloseIcon from "@mui/icons-material/Close";
import QuestionIcon from "@mui/icons-material/QuestionMark";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import SearchIcon from "@mui/icons-material/Search";
import { toast } from "react-toastify";
import { fetchWithAuth } from "../../utils/fetchWithAuth";


const Events = () => {
  const userSlug = localStorage.getItem("userSlug");
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rsvpSummaries, setRsvpSummaries] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  const [page, setPage] = useState(1);


  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetchWithAuth(`http://localhost:5001/api/events/${userSlug}/my-events`);
        const data = await response.json();

        if (response.ok) {
          setEvents(data.events);
        } else if (response.status === 404) {
          toast.error("No events found for this user.");
          navigate(`/${userSlug}`);
        } else {
          toast.error("Failed to fetch events:", data);
        }
      } catch (error) {
        toast.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []); // Fetch user's events

  useEffect(() => {
    const fetchSummaries = async () => {
      const summaries = {};

      await Promise.all(
        events.map(async (event) => {
          try {
            const res = await fetchWithAuth(
              `http://localhost:5001/api/rsvps/${event.slug}/summary`,
              {
                method: "GET",
              }
            );
            const data = await res.json();
            summaries[event.slug] = data.data;
          } catch (err) {
            console.error(`Error fetching RSVP summary for ${event.slug}`);
          }
        })
      );

      setRsvpSummaries(summaries);
    };

    if (events.length > 0) fetchSummaries();
  }, [events]); // Fetch RSVP summaries for each event

  const filterEvents = events.filter((event) => {
    return (
      event.event_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.state.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.username.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }); // Filter events based on search term

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "90vh",
        }}
      >
        <CircularProgress sx={{ color: "#6c63ff" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ px: { xs: 2, sm: 10, md: 8, lg: 18 }, py: 4 }}>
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
        My Events
      </Typography>

      <Box
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        alignItems="center"
        justifyContent="center"
        gap={2}
        mx={{ xs: 2, sm: 4, md: 6 }}
        my={4}
      >
        <TextField
          variant="outlined"
          placeholder="Search by event, city, state, or host"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            flex: 1,
            minWidth: { xs: "100%", sm: "300px" },
          }}
        />
      </Box>
      {events.length === 0 ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Typography variant="h5" color="textDisabled">No Events</Typography>
        </Box>
      ) : (
        <Box>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 2,
              justifyContent: "center",
            }}
          >
            {filterEvents.map((event) => {
              const slugifiedUser = `${event.username
                ?.toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")}-${event.user_tag}`;
              const summary = rsvpSummaries[event.slug];

              return (
                <Box key={event.id} sx={{ width: "100%" }}>
                  <Link
                    to={`/${slugifiedUser}/my-events/${event.slug}`}
                    style={{ textDecoration: "none", width: "100%" }}
                  >
                    <Card
                      sx={{
                        display: "flex",
                        flexDirection: { xs: "column", md: "row" },
                        boxShadow: 2,
                        borderRadius: 2,
                        overflow: "hidden",
                        gap: 2,
                        "&:hover": { boxShadow: 4 },
                      }}
                    >
                      {event.banner_url && (
                        <CardMedia
                          component="img"
                          image={event.banner_url}
                          alt="Event banner"
                          sx={{
                            width: { xs: "100%", md: 270 },
                            height: 200,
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
                            variant="h5"
                            color="#533b78"
                            fontWeight={500}
                            gutterBottom
                          >
                            {event.event_name}
                          </Typography>

                          <Typography variant="body2" gutterBottom>
                            <strong>Date & Time:</strong>{" "}
                            {new Date(event.event_date).toLocaleString()}
                          </Typography>

                          <Typography variant="body2" gutterBottom>
                            <strong>Location:</strong> {event.city},{" "}
                            {event.state}
                          </Typography>

                          {summary && (
                            <>
                              <Box
                                sx={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: 2,
                                  alignItems: "left",
                                  flexDirection: { xs: "row" },
                                  fontSize: "0.95rem",
                                }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    gap: 2,
                                    color: "white",
                                  }}
                                >
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 0.5,
                                      bgcolor: "success.main",
                                      px: 1,
                                      py: 0.5,
                                      borderRadius: "4px",
                                    }}
                                  >
                                    <DoneIcon fontSize="small" />
                                    <Typography variant="body2">
                                      {summary.yes}
                                    </Typography>
                                  </Box>

                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 0.5,
                                      bgcolor: "warning.main",
                                      px: 1,
                                      py: 0.5,
                                      borderRadius: "4px",
                                    }}
                                  >
                                    <QuestionIcon fontSize="small" />
                                    <Typography variant="body2">
                                      {summary.maybe}
                                    </Typography>
                                  </Box>

                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 0.5,
                                      bgcolor: "error.main",
                                      px: 1,
                                      py: 0.5,
                                      borderRadius: "4px",
                                    }}
                                  >
                                    <CloseIcon fontSize="small" />
                                    <Typography variant="body2">
                                      {summary.no}
                                    </Typography>
                                  </Box>
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 0.5,
                                      bgcolor: "#533b78",
                                      px: 1,
                                      py: 0.5,
                                      borderRadius: "4px",
                                    }}
                                  >
                                    <PeopleAltIcon fontSize="small" />
                                    <Typography variant="body2">
                                      <strong>Total Guests:</strong>{" "}
                                      {summary.total_guests}
                                    </Typography>
                                  </Box>
                                </Box>
                              </Box>
                            </>
                          )}
                        </CardContent>
                      </Box>
                    </Card>
                  </Link>
                </Box>
              );
            })}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default Events;
