import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import exportFromJSON from "export-from-json";
import { toast } from "react-toastify";
import { useTheme, useMediaQuery } from "@mui/material";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
} from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CircularProgress from "@mui/material/CircularProgress";
import { fetchWithAuth } from "../../utils/fetchWithAuth";

const Rsvps = () => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));

  const { userSlug, slug } = useParams();

  const [rsvps, setRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [event_name, setEventName] = useState("");
  const [chartData, setChartData] = useState([]);
  


  useEffect(() => {

    const fetchRsvps = async () => {
      try {
        const response = await fetchWithAuth(
          `http://localhost:5001/api/rsvps/${userSlug}/event/${slug}`,
          {
            method: "GET",
          }
        );

        const data = await response.json();
        if (response.ok) {
          setRsvps(data.rsvps);
          setEventName(data.event.event_name);

          const rsvpCounts = {
            yes: 0,
            maybe: 0,
            no: 0,
          };

          data.rsvps.forEach((r) => {
            if (r.response_status === "yes") rsvpCounts.yes++;
            else if (r.response_status === "maybe") rsvpCounts.maybe++;
            else if (r.response_status === "no") rsvpCounts.no++;
          });

          setChartData([
            { name: "Yes", value: rsvpCounts.yes },
            { name: "Maybe", value: rsvpCounts.maybe },
            { name: "No", value: rsvpCounts.no },
          ]);

        } else if (response.status === 404) {
          toast.error("User or event not found.");
        } else {
          toast.error("An error occurred while fetching RSVPs.");
          console.error("Error fetching RSVPs:", data);
        }
      } catch (error) {
        console.error("Error fetching RSVPs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRsvps();
  }, [userSlug, slug]);

  const filteredChartData = chartData.filter((entry) => entry.value > 0);


  const handleDownload = async () => {
    const filename = `${event_name.replace(/\s+/g, "_")}`;
    const data = rsvps.map((attendee) => ({
      AttendeeName: attendee.attendee_name,
      Email: attendee.email,
      RsvpStatus: attendee.response_status,
      Guests: attendee.number_of_guests,
      Response: attendee.message,
    }));
    const exportType = exportFromJSON.types.csv;

    exportFromJSON({ data, fileName: filename, exportType });
    toast.success("CSV downloaded successfully!");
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

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", mt: 4, px: 2 }}>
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
        {event_name}
      </Typography>

      {chartData.length > 0 && (
        <Paper elevation={3} sx={{ my: 4, p: 2 }}>
          <Typography
            variant="h5"
            sx={{
              mb: 3,
              fontWeight: 700,
              fontFamily: "Montserrat",
              color: "#3f3d56",
              textAlign: "center",
            }}
          >
            RSVP Overview
          </Typography>

          <ResponsiveContainer width="100%" height={340}>
            <PieChart>
              <Pie
                data={filteredChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, percent }) =>
                  `${name} (${(percent * 100).toFixed(0)}%)`
                }
                stroke="#fff"
                strokeWidth={2}
                labelLine={false}
                labelPosition="inside"
              >
                {filteredChartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.name === "Yes"
                        ? "#4caf50"
                        : entry.name === "Maybe"
                        ? "#ff9800"
                        : "#f44336"
                    }
                  />
                ))}
              </Pie>

              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  fontFamily: "Roboto",
                }}
                formatter={(value, name) => [`${value} RSVP(s)`, name]}
              />

              <Legend
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
                iconType="circle"
                wrapperStyle={{
                  fontSize: "14px",
                  fontFamily: "Roboto",
                  marginTop: "16px",
                  color: "#333",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </Paper>
      )}

      <Paper elevation={3} sx={{ my: 4, p: 2 }}>
        <Box sx={{ display: "flex", mb: 2 }}>
          <Button
            variant="contained"
            sx={{
              my: 2,
              backgroundColor: "#533b78",
              "&:hover": {
                backgroundColor: "#412d5e",
              },
            }}
            onClick={handleDownload}
            fullWidth
          >
            Download CSV
          </Button>
        </Box>
        {rsvps.length === 0 ? (
          <Typography sx={{ mt: 2, p: 2 }} color="text.secondary">
            No RSVPs yet!
          </Typography>
        ) : (
          <>
            {isSmallScreen ? (
              <Box>
                {rsvps.map((attendee) => (
                  <Accordion key={attendee.id}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography>
                        <b>{attendee.attendee_name}</b>
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography>Email: {attendee.email}</Typography>
                      <Typography>
                        Status: {attendee.response_status}
                      </Typography>
                      <Typography>
                        Guests: {attendee.number_of_guests}
                      </Typography>
                      <Typography>Message: {attendee.message}</Typography>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Box>
            ) : (
              <Box
                sx={{
                  border: "1px solid #e0e0e0",
                  borderRadius: 2,
                  p: 2,
                }}
              >
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>
                        <b>Attendee Name</b>
                      </TableCell>
                      <TableCell>
                        <b>Email</b>
                      </TableCell>
                      <TableCell>
                        <b>RSVP Status</b>
                      </TableCell>
                      <TableCell>
                        <b>Guests</b>
                      </TableCell>
                      <TableCell>
                        <b>Response</b>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rsvps.map((attendee) => (
                      <TableRow key={attendee.id}>
                        <TableCell>{attendee.attendee_name}</TableCell>
                        <TableCell>{attendee.email}</TableCell>
                        <TableCell>{attendee.response_status}</TableCell>
                        <TableCell>{attendee.number_of_guests}</TableCell>
                        <TableCell>{attendee.message}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Box>
  );
};

export default Rsvps;
