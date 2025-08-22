import React from "react";
import { Box, Grid, Typography, List, ListItem } from "@mui/material";
import { features } from "./homeData";
const FeatureSection = () => {
  return (
    <Box sx={{ my: 16 }} maxWidth={"900px"} mx="auto">
      <Box sx={{ mx: 2 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 3,
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontFamily: "playfair-display, serif",
              fontStyle: "italic",
              color: "#533B78",
              textAlign: "center",
              fontSize: { xs: "2rem", md: "2.5rem" },
            }}
          >
            Save your energy for planning your event, not wasting it on the invite
          </Typography>

          <Typography
            variant="body1"
            sx={{ fontSize: "1.3rem", textAlign: "justify" }}
          >
            Other RSVP websites are overrun with ads, bloated with features, and take forever to set up. It's time for something new...
          </Typography>

          <List sx={{ pl: 2 }}>
            {features.map((feature, index) => (
              <ListItem key={index} sx={{ display: "list-item", pl: 0, mb: 2 }}>
                <Typography
                  component="span"
                  sx={{
                    color: "#FF6584",
                    fontWeight: 500,
                    fontStyle: "italic",
                    fontSize: "1.1rem",
                    display: "inline",
                  }}
                >
                  {feature.title}
                </Typography>{" "}
                {feature.description}
              </ListItem>
            ))}
          </List>
        </Box>
      </Box>
    </Box>
  );
};

export default FeatureSection;
