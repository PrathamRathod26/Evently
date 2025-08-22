import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CardActionArea,
  CardMedia,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { fetchWithAuth } from "../../utils/fetchWithAuth";

const UserRsvps = () => {
  const { userSlug } = useParams();

  const [rsvps, setRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchRsvps = async () => {
      try {
        const response = await fetchWithAuth(
          `http://localhost:5001/api/rsvps/${userSlug}`,
          { method: "GET" }
        );

        if (response.ok) {
          const result = await response.json();
          setRsvps(result.data);
        } else {
          setError("No RSVPs found for this user.");
        }
      } catch (error) {
        console.error("Error fetching RSVPs:", error);
        setError("Something went wrong.");
      } finally {
        setLoading(false);
      }
    };
    fetchRsvps();
  }, [userSlug]);

  const handleEdit = (rsvp) => {
    if (!rsvp || !rsvp.event_slug) {
      console.warn("Invalid RSVP data for editing.");
      return;
    }
    navigate(`/rsvp/edit/${rsvp.event_slug}`);
  };

  if (loading)
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "90vh",
        }}
      >
        <CircularProgress />
      </Box>
    );

  if (rsvps.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "90vh",
        }}
      >
        <Typography variant="h5" color="textSecondary">
          No RSVPs found for this user.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ px: { xs: 2, md: 8, lg: 32 }, py: 4 }}>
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
        Your RSVPs
      </Typography>

      <Grid spacing={3}>
        {rsvps.map((rsvp, index) => (
          <Grid item xs={12} key={index}>
            <Box sx={{ position: "relative" }}>
              <Card
                sx={{
                  display: "flex",
                  alignItems: "center",
                  my: 2,
                  backgroundColor:
                    rsvp.response_status === "yes"
                      ? "#e6f4ea"
                      : rsvp.response_status === "no"
                      ? "#fdecea"
                      : rsvp.response_status === "maybe"
                      ? "#fff8e1"
                      : "#f7f7f7",
                  transition: "background-color 0.3s",
                }}
                onClick={() => handleEdit(rsvp)}
              >
                <CardActionArea
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    width: "100%",
                  }}
                >
                  {rsvp.banner_url && (
                    <CardMedia
                      component="img"
                      image={rsvp.banner_url}
                      alt="Event banner"
                      sx={{
                        width: { xs: "100%", sm: 300 },
                        height: 200,
                        objectFit: "cover",
                      }}
                    />
                  )}
                  <Box sx={{ flex: 1 }}>
                    <CardContent>
                      <Typography variant="h5" color="Black" fontWeight={500}>
                        {rsvp.event_name}
                      </Typography>
                      <Typography sx={{ mt: 1 }}>
                        <strong>Response:</strong> {rsvp.response_status}
                      </Typography>
                      <Typography>
                        <strong>Guests:</strong> {rsvp.number_of_guests}
                      </Typography>
                      {rsvp.message && (
                        <Typography sx={{ mt: 1 }}>
                          <strong>Message:</strong> {rsvp.message}
                        </Typography>
                      )}
                    </CardContent>
                  </Box>
                </CardActionArea>
              </Card>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default UserRsvps;
