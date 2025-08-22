import { Link } from "react-router-dom";
import {
  Box,
  Typography,
  Link as MuiLink,
  Divider,
} from "@mui/material";
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";

const Footer = () => {
  const exploreLinks = {
    "How it Works": "/how-it-works",
    FAQs: "/faqs",
    About: "/about",
  };

  return (
    <Box sx={{ backgroundColor: "#533B78", color: "#fff", pt: 4 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-around",
          flexDirection: { xs: "column", sm: "row" },
          mx: 2,
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h6" gutterBottom>
            Explore
          </Typography>

          <Box
            component="ul"
            sx={{
              listStyle: "none",
              pl: 0,
              display: "flex",
              flexDirection: "column",
              gap: 1,
            }}
          >
            {Object.entries(exploreLinks).map(([label, path]) => (
              <li key={label}>
                <MuiLink
                  component={Link}
                  to={path}
                  underline="none"
                  color="inherit"
                  sx={{ color: "#fff" }}
                >
                  <Typography variant="body2" color="inherit">
                    {label}
                  </Typography>
                </MuiLink>
              </li>
            ))}
          </Box>
        </Box>

        <Divider sx={{ backgroundColor: "#fff", display:{sm:"none"}}} />

        <Box>
          <Typography variant="h5" gutterBottom>
            Follow Us
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <MuiLink
              href="https://facebook.com"
              underline="none"
              color="inherit"
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <FaFacebookF />
                <Typography variant="body1">Facebook</Typography>
              </Box>
            </MuiLink>

            <MuiLink
              href="https://instagram.com"
              underline="none"
              color="inherit"
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <FaInstagram />
                <Typography variant="body1">Instagram</Typography>
              </Box>
            </MuiLink>

            <MuiLink
              href="https://twitter.com"
              underline="none"
              color="inherit"
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <FaTwitter />
                <Typography variant="body1">Twitter</Typography>
              </Box>
            </MuiLink>

            <MuiLink
              href="https://youtube.com"
              underline="none"
              color="inherit"
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <FaYoutube />
                <Typography variant="body1">YouTube</Typography>
              </Box>
            </MuiLink>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ backgroundColor: "#fff", my: 4 }} />

      <Box sx={{ textAlign: "center", pb: 2 }}>
        <Typography variant="body2">
          &copy; {new Date().getFullYear()} Evently. All rights reserved.
        </Typography>
        <Box sx={{ mt: 1 }}>
          <Link
            to="/privacy"
            style={{
              color: "#fff",
              textDecoration: "none",
              marginRight: "1.5rem",
            }}
          >
            Privacy Policy
          </Link>
          <Link to="/terms" style={{ color: "#fff", textDecoration: "none" }}>
            Terms of Service
          </Link>
        </Box>
      </Box>
    </Box>
  );
};

export default Footer;
