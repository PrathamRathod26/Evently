import React from "react";
import { Box, Container, Typography, Button } from "@mui/material";
import Fotter from "../../layout/Fotter.jsx";

const steps = [
  {
    title: "Craft Your Custom Event Page",
    description:
      "Easily design a personalized event page with all the necessary details including title, date, venue, and a description that captures the vibe of your event.",
  },
  {
    title: "Share Your Invite Link",
    description:
      "Once your event page is ready, share it with your guests through a unique URL via social media, messaging apps, or email.",
  },
  {
    title: "Gather RSVPs with Ease",
    description:
      "Guests can quickly respond to your invitation with a simple click. Track who’s coming and get real-time updates directly on your dashboard.",
  },
  {
    title: "Celebrate Your Success",
    description:
      "With all logistics handled smoothly, focus on enjoying your event with your guests. Evently ensures a stress-free experience from start to finish.",
  },
];

const HowItWork = () => {
  return (
    <>
      <Container maxWidth="sm" sx={{ py: 16 }}>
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
          How it Works?
        </Typography>
        <Typography
          variant="h6"
          align="center"
          mb={5}
          sx={{ color: "#271c39ff" }}
        >
          Evently is designed to make event management simple and efficient.
          Here’s how it works:
        </Typography>

        <Box
          sx={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            ml: 4,
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: 8,
              bottom: 64,
              left: -25,
              width: "2px",
              backgroundColor: "#ccc",
            }}
          />

          {steps.map((step, index) => (
            <Box
              key={index}
              sx={{
                display: "flex",
                alignItems: "flex-start",
                mb: index === steps.length - 1 ? 0 : 5,
                position: "relative",
              }}
            >
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  backgroundColor: "#271c39ff",
                  position: "absolute",
                  left: -32,
                  top: 4,
                }}
              />

              <Box>
                <Typography variant="h6">{step.title}</Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  align="justify"
                >
                  {step.description}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>

        <Box mt={5} textAlign="center">
          <Button
            variant="contained"
            color="primary"
            sx={{ backgroundColor: "#533B78" }}
          >
            Create An Event
          </Button>
        </Box>
      </Container>
      <Fotter />
    </>
  );
};

export default HowItWork;
