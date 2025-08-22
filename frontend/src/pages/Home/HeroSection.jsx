import { Box, Button, Grid, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const HeroSection = () => {
  const navigate = useNavigate();
  return (
    <Box>
      <Box sx={{ height: "400px", overflow: "hidden" }}>
        <img
          src="https://invite.social/img/home-banner.jpg"
          alt="Event Banner"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Box>

      <Box justifyContent="center" sx={{ maxWidth: "900px", mx: "auto" }}>
        <Box size={{ xs: 12, sm: 10, md: 8, lg: 6 }} sx={{ mt: 6 }}>
          <Box sx={{ textAlign: "center", py: 6, px: 2 }}>
            <Typography
              variant="h4"
              component="div"
              sx={{
                fontFamily: "playfair-display, serif",
                fontStyle: "italic",
                mb: 4,
              }}
            >
              <div>Free Classy Customizable</div>
              <div style={{ color: "#533B78" }}>
                Online Event RSVP & Invitation Website
              </div>
            </Typography>

            <Typography
              variant="body1"
              sx={{
                fontSize: "1.2rem",
                color: "#333",
                textAlign: "justify",
                mb: 4,
              }}
            >
              Whether you're looking to host a small gathering or a large event,
              Evently has got you covered. Our platform makes it easy to create,
              manage, and promote your events with just a few clicks. Evently
              offers a array of stylish designs and user-friendly tools to make
              your event planning seamless and your invitations memorable. Join
              us today and start creating unforgettable experiences for you and
              your guests.
            </Typography>

            <Box sx={{ textAlign: "center" }}>
              <Button
                component={Link}
                to="/how-it-works"
                variant="contained"
                sx={{
                  backgroundColor: "#533B78",
                  color: "#fff",
                  "&:hover": {
                    backgroundColor: "#432a5f",
                  },
                  fontFamily: "Montserrat, sans-serif",
                  fontWeight: 600,
                }}
              >
                How it Works
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default HeroSection;
