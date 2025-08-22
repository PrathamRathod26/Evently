import React from "react";
import { Box, Typography, Avatar, Container } from "@mui/material";
import profilePhoto from "../../assets/profile-photo.jpg";
import Fotter from "../../layout/Fotter.jsx";

const About = () => {
  return (
    <Box sx={{  minHeight: "95vh", display: "flex", flexDirection: "column" }}>
      <Container maxWidth="sm" sx={{ my: "auto", fontFamily: "Arial, sans-serif" }}>
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          textAlign="center"
          gap={2}
        >
          <Avatar
            src={profilePhoto}
            alt="Profile"
            sx={{ width: 150, height: 150 }}
          />
          <Typography variant="h4">Hi, my name is Pratham</Typography>
          <Typography variant="h6" color="textSecondary">
            I am a passionate developer currently studying at Adani University,
            with a keen interest in full-stack development.
          </Typography>
          <Typography variant="h6" color="textSecondary">
            I’ve built several projects using React, Django, and Flutter. I
            enjoy solving problems, participating in hackathons, and
            continuously learning new technologies.
          </Typography>
          <Typography variant="h6" color="textSecondary">
            My goal is to build applications that are both user-friendly and
            technically robust. I believe in the power of clean code and
            collaborative learning.
          </Typography>
        </Box>
      </Container>
      <Fotter />
    </Box>
  );
};

export default About;
