import React from "react";
import {
  Box,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Container,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import faqs from "./faqs";
import NavBar from "../../layout/NavBar.jsx";
import Fotter from "../../layout/Fotter.jsx";

const Faqs = () => {
  return (
    <>
    <Container sx={{ py: 6, maxWidth: "md" }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        sx={{
          fontFamily: "Play-Fairy",
          letterSpacing: 6,
          color: "#533B78",
          mb: 6,
        }}
      >
        Frequently Asked Questions!
      </Typography>

      {faqs.map((faq, index) => (
        <Accordion key={index} sx={{ my: 3 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography sx={{ fontWeight: "500" }}>{faq.question}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>{faq.answer}</Typography>
          </AccordionDetails>
        </Accordion>
      ))}
    </Container>
      <Fotter />
    </>
  );
};

export default Faqs;
