import { useEffect, useState } from "react";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import DoneIcon from "@mui/icons-material/Done";
import QuestionIcon from "@mui/icons-material/QuestionMark";
import CloseIcon from "@mui/icons-material/Close";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import {
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  CircularProgress,
  Modal,
} from "@mui/material";
import { generateUserSlug } from "../../utils/functions.js";
import { Link, useNavigate } from "react-router-dom";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { toast } from "react-toastify";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { fetchWithAuth } from "../../utils/fetchWithAuth.js";

const User = () => {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [loadingUser, setLoadingUser] = useState(true);
  const [loading, setLoading] = useState(true);
  const [rsvpSummaries, setRsvpSummaries] = useState({});
  const [rsvps, setRsvps] = useState([]);
  const userSlug = localStorage.getItem("userSlug");
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState("verify");
  const [password, setPassword] = useState("");
  const [editValues, setEditValues] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showNewConfirmPassword, setShowNewConfirmPassword] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      setLoadingUser(true);
      try {
        const response = await fetchWithAuth(
          `http://localhost:5001/api/users/${userSlug}`,
          {
            method: "GET",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch user info");
        }

        const data = await response.json();
        setUser(data.user);
      } catch (error) {
        toast.error("Error fetching user info. Please try again later.");
        console.error("Error fetching user info:", error);
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUser();
  }, [userSlug]); // Fetch user information based on the slug from local storage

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
            toast.error(
              `Error fetching RSVP summary for ${event.slug}. Please try again later.`
            );
          }
        })
      );

      setRsvpSummaries(summaries);
    };

    if (events.length > 0) fetchSummaries();
  }, [events, userSlug]); // Fetch RSVP summaries for each event

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetchWithAuth(
          `http://localhost:5001/api/events/${userSlug}/my-events`,
          {
            method: "GET",
          }
        );
        const data = await response.json();

        if (response.ok) {
          setEvents(data.events);
        } else {
          toast.error(`Failed to fetch events: ${data.message}`);
        }
      } catch (error) {
        toast.error(`Error fetching events. ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [userSlug]); // Fetch user's events

  useEffect(() => {
    const fetchRsvps = async () => {
      try {
        const response = await fetchWithAuth(
          `http://localhost:5001/api/rsvps/${userSlug}`,
          { method: "GET" }
        );

        const result = await response.json();
        if (response.ok) {
          setRsvps(result.data);
        } else {
          toast.error(`Failed to fetch RSVPs: ${result.message}`);
        }
      } catch (error) {
        toast.error(`Error fetching RSVPs: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };
      fetchRsvps();
      setLoading(false);
  }, [userSlug]); // Fetch user's RSVPs

  const handleEdit = (rsvp) => {
    if (!rsvp || !rsvp.event_slug) {
      console.warn("Invalid RSVP data for editing.");
      return;
    }
    navigate(`/rsvp/edit/${rsvp.event_slug}`);
  }; // Navigate to RSVP edit page

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5001/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Error logging out:", error);      
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("userSlug");
      navigate("/");
    }
  };

  const handleDelete = async () => {
    if (!userSlug) {
      toast.error("User not Logged in");
      return;
    }

    try {
      const response = await fetchWithAuth(
        `http://localhost:5001/api/users/delete/${userSlug}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("userSlug");
        navigate("/");
      } else {
        const errorData = await response.json();
        toast.error(`Failed to delete account: ${errorData.message}`);
      }
    } catch (error) {
      toast.error(`Error deleting account: ${error.message}`);
    }
  };

  const verifyPassword = async () => {
    try {
      const response = await fetchWithAuth(
        `http://localhost:5001/api/auth/verify-password`,
        {
          method: "POST",
          body: JSON.stringify({ password }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setModalStep("edit");
        setEditValues({
          username: user.username,
          email: user.email,
          password: "",
          confirmPassword: "",
        });
        setPassword("");
      } else if (response.status === 401) {
        toast.error("Invalid password. Please try again.");
      } else {
        const errorData = await response.json();
        toast.error(`Password Varification failed ${errorData.message}`);
      }
    } catch (error) {
      toast.error(`Error verifying password: ${error.message}`);
    } finally {
      setPassword("");
    }
  };

  const handleSaveEdit = async () => {
    if (editValues.password && editValues.confirmPassword) {
      if (editValues.password !== editValues.confirmPassword) {
        toast.error("Passwords do not match. Please try again.");
        return;
      }
    }

    try {
      const body = {
        username: editValues.username,
        email: editValues.email,
        ...(editValues.password ? { password: editValues.password } : {}),
      };

      const response = await fetchWithAuth(
        `http://localhost:5001/api/users/${userSlug}/edit-account`,
        {
          method: "PUT",
          body: JSON.stringify(body),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setIsModalOpen(false);
        setModalStep("verify");
        const newSlug = generateUserSlug(
          data.user.username,
          data.user.user_tag
        );
        localStorage.setItem("userSlug", newSlug);
        localStorage.setItem("accessToken", data.token);
        navigate(`/${newSlug}`);
      } else {
        toast.error(`Failed to update account: ${response.statusText}`);
        const errorData = await response.json();
      }
    } catch (error) {
      toast.error(`Error updating account: ${error.message}`);
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const handleClickNewPassword = () => {
    setShowNewPassword(!showNewPassword);
  };
  const handleClickNewConfirmPassword = () => {
    setShowNewConfirmPassword(!showNewConfirmPassword);
  };

  if (loadingUser) {
    return (
      <>
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
        <Box display="flex" justifyContent="center" mt={4}>
          <Typography variant="body1" color="text.secondary">
            Loading user information...
          </Typography>
        </Box>
      </>
    );
  }

  if (!user) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <Typography variant="body1" color="text.secondary">
          You are not logged in. Please log in to view your account details.
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      display={"flex"}
      flexDirection={{ xs: "column-reverse", sm: "column-reverse", md: "row" }}
      mt={4}
      gap={2}
      p={2}
    >
      <Box display="flex" flexDirection={"column"} gap={2} flex={1.9}>
        <Paper display="flex" sx={{ p: 2 }} elevation={3}>
          <Typography variant="h6" color="textPrimary" gutterBottom fontWeight={700}>
            Your Events
          </Typography>
          <Box display="flex" flexDirection="column" gap={1} my={2}>
            {loading ? (
              <Box display="flex" justifyContent="center" mt={2}>
                <CircularProgress />
              </Box>
            ) : (
              <>
                {events.length > 0 ? (
                  events.map((event) => {
                    const summary = rsvpSummaries[event.slug];
                    const slugifiedUser = generateUserSlug(
                      user.username,
                      event.user_tag
                    );
                    return (
                      <Box
                        key={event.id}
                        sx={{
                          p: 2,
                          border: "1px solid #ccc",
                          borderRadius: "4px",
                          ":hover": {
                            backgroundColor: "#f5f5f5",
                          },
                        }}
                      >
                        <Link
                          to={`/${slugifiedUser}/my-events/${event.slug}`}
                          style={{ textDecoration: "none" }}
                        >
                          <Box
                            display={"flex"}
                            flexDirection={"row"}
                            justifyContent={"space-between"}
                          >
                            <Box display={"flex"} flexDirection="column" gap={0.5}>
                              <Typography variant="h6" color="textPrimary" fontWeight={600}>
                                {event.event_name}
                              </Typography>
                              <Box display={"flex"} alignItems="center" gap={1}>
                                <CalendarTodayIcon color="secondary" />
                                <Typography
                                  variant="body2"
                                  color="textPrimary"
                                >
                                  {new Date(event.event_date).toLocaleString(
                                    "en-US",
                                    {
                                      month: "long",
                                      day: "numeric",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }
                                  )}
                                </Typography>
                              </Box>
                              <Box display={"flex"} alignItems="center" gap={1}>
                                <LocationOnIcon color="primary" />
                                <Typography variant="body1" color="textPrimary">
                                  {event.city}, {event.state}
                                </Typography>
                              </Box>

                              <Box>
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
                                            bgcolor: "#533B78",
                                            px: 1,
                                            py: 0.5,
                                            borderRadius: "4px",
                                          }}
                                        >
                                          <PeopleAltIcon fontSize="small" />
                                          <Typography variant="body2">
                                            {summary.total_guests}
                                          </Typography>
                                        </Box>
                                      </Box>
                                    </Box>
                                  </>
                                )}
                              </Box>
                            </Box>
                            <Box display={"flex"} alignItems="center">
                              <NavigateNextIcon color="secondary"/>
                            </Box>
                          </Box>
                        </Link>
                      </Box>
                    );
                  })
                ) : (
                  <Typography variant="body1" color="textSecondary">
                    No events found.
                  </Typography>
                )}
              </>
            )}
          </Box>
        </Paper>

        <Paper display="flex" sx={{ p: 2 }} elevation={3}>
          <Typography variant="h6" color="textPrimary" gutterBottom fontWeight={700}>
            Your RSVPs
          </Typography>
          <Box>
            {rsvps.length > 0 ? (
              <Box>
                {rsvps.map((rsvp, index) => {
                  return (
                    <Box
                      key={index}
                      sx={{
                        p: 2,
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                        mb: 2,
                        backgroundColor:
                          rsvp.response_status === "yes"
                            ? "#e6f4ea"
                            : rsvp.response_status === "no"
                            ? "#fdecea"
                            : rsvp.response_status === "maybe"
                            ? "#fff8e1"
                            : "#f7f7f7",
                        transition: "background-color 0.3s",
                        ":hover": {
                          backgroundColor:
                            rsvp.response_status === "yes"
                              ? "#d2fadd"
                              : rsvp.response_status === "no"
                              ? "##fcd8d4"
                              : rsvp.response_status === "maybe"
                              ? "#fff1c2"
                              : "#f7f7f7",
                        },
                      }}
                      onClick={() => handleEdit(rsvp)}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          flexDirection: "row",
                          alignItems: "center",
                        }}
                      >
                        <Box display={"flex"} flexDirection="column" gap={1}>
                          <Typography variant="h6" color="textPrimary" fontWeight={600}>
                            {rsvp.event_name}
                          </Typography>
                          <Box display={"flex"} alignItems="center" gap={1}>
                            <CalendarTodayIcon color="secondary" />
                            <Typography variant="body2" color="textPrimary">
                              {new Date(rsvp.event_date).toLocaleString(
                                "en-US",
                                {
                                  month: "long",
                                  day: "numeric",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </Typography>
                          </Box>
                          <Typography variant="body1" color="textPrimary">
                            <strong>Your Response:</strong>{" "}
                            {rsvp.response_status.toLocaleString()}
                          </Typography>
                          <Typography variant="body1" color="textPrimary">
                            <strong>Guests:</strong> {rsvp.number_of_guests}
                          </Typography>
                        </Box>
                        <Box>
                          <NavigateNextIcon />
                        </Box>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Typography variant="body1" color="textSecondary">
                No RSVPs found.
              </Typography>
            )}
          </Box>
        </Paper>
      </Box>
      <Box display={"flex"} gap={2} flex={1.1} flexDirection={"column"}>
        <Paper display="flex" mt={4} sx={{ p: 2 }} elevation={3}>
          <Typography variant="h6" color="textPrimary" gutterBottom fontWeight={700}>
            My account details
          </Typography>

          <Box display="flex" flexDirection="column" gap={2} my={2}>
            <Box>
              <Typography variant="subtitle2" color="textSecondary">
                Username: 
              </Typography>
              <Typography variant="body1" color="textPrimary" fontWeight={600}>
                {user.username}
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" color="textSecondary">
                Email:
              </Typography>
              <Typography variant="body1" color="textPrimary" fontWeight={600}>
                {user.email}
              </Typography>
            </Box>
          </Box>
          <Box alignItems={"center"} display="flex" justifyContent="flex-end">
            <Button
              variant="contained"
              sx={{
                backgroundColor: "#533B78",
                color: "white",
                ":hover": { backgroundColor: "#3e2a5c" },
              }}
              onClick={() => {
                setIsModalOpen(true);
              }}
            >
              Edit Account
            </Button>
            <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)}>
              <Paper
                sx={{
                  p: 3,
                  maxWidth: 500,
                  mx: "auto",
                  my: "20vh",
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  borderRadius: 4,
                }}
              >
                {modalStep === "verify" ? (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                      m: 2,
                    }}
                  >
                    <Typography variant="h6">Verify Password</Typography>
                    <TextField
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      fullWidth
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={handleClickShowPassword}
                              onMouseDown={handleMouseDownPassword}
                              edge="end"
                              sx={{ color: "#533B78" }}
                            >
                              {showPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <Button
                      variant="contained"
                      onClick={() => {
                        verifyPassword();
                      }}
                      sx={{
                        backgroundColor: "#533B78",
                        color: "white",
                        ":hover": { backgroundColor: "#3e2a5c" },
                      }}
                    >
                      Verify
                    </Button>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                      m: 2,
                    }}
                  >
                    <Typography variant="h6">Edit Account Info</Typography>

                    <TextField
                      label="Username"
                      value={editValues.username}
                      onChange={(e) =>
                        setEditValues({
                          ...editValues,
                          username: e.target.value,
                        })
                      }
                      fullWidth
                    />
                    <TextField
                      label="Email"
                      value={editValues.email}
                      onChange={(e) =>
                        setEditValues({ ...editValues, email: e.target.value })
                      }
                      fullWidth
                    />
                    <Typography variant="body2" color="textSecondary">
                      Change Password? (Leave blank to keep current password)
                    </Typography>
                    <TextField
                      type={showNewPassword ? "text" : "password"}
                      label="Password"
                      value={editValues.password}
                      onChange={(e) =>
                        setEditValues({
                          ...editValues,
                          password: e.target.value,
                        })
                      }
                      fullWidth
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={handleClickNewPassword}
                              onMouseDown={handleMouseDownPassword}
                              edge="end"
                              sx={{ color: "#533B78" }}
                            >
                              {showNewPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <TextField
                      type={showNewConfirmPassword ? "text" : "password"}
                      label="Confirm Password"
                      value={editValues.confirmPassword}
                      onChange={(e) =>
                        setEditValues({
                          ...editValues,
                          confirmPassword: e.target.value,
                        })
                      }
                      fullWidth
                      helperText="Re-enter your password to confirm."
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={handleClickNewConfirmPassword}
                              onMouseDown={handleMouseDownPassword}
                              edge="end"
                              sx={{ color: "#533B78" }}
                            >
                              {showNewConfirmPassword ? (
                                <VisibilityOff />
                              ) : (
                                <Visibility />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <Button
                      variant="contained"
                      onClick={handleSaveEdit}
                      sx={{
                        backgroundColor: "#533B78",
                        color: "white",
                        ":hover": { backgroundColor: "#3e2a5c" },
                      }}
                    >
                      Save Changes
                    </Button>
                  </Box>
                )}
              </Paper>
            </Modal>
          </Box>
        </Paper>

        <Paper mt={4} sx={{ p: 2 }} elevation={3}>
          <Box
            display={"flex"}
            flexDirection="row"
            justifyContent="space-between"
          >
            <Typography variant="h6" color="textPrimary" gutterBottom fontWeight={700}>
              Log out of account
            </Typography>
            <Button variant="contained" color="warning" onClick={handleLogout}>
              Log Out
            </Button>
          </Box>
        </Paper>

        <Paper mt={4} sx={{ p: 2 }} elevation={3}>
          <Box
            display={"flex"}
            flexDirection={"row"}
            justifyContent={"space-between"}
          >
            <Typography variant="h6" color="textPrimary" gutterBottom fontWeight={700}>
              Delete account
            </Typography>
            <Button variant="contained" color="error" onClick={handleDelete}>
              Delete
            </Button>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default User;
