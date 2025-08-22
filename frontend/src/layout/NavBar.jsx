import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Button,
  Drawer,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Box,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import AuthModal from "../components/AuthModal";

function NavBar() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userSlug, setUserSlug] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    const storedSlug = localStorage.getItem("userSlug");

    if (token && storedSlug) {
      setIsLoggedIn(true);
      setUserSlug(storedSlug);
    } else {
      setIsLoggedIn(false);
      setUserSlug("");
    }
  }, []);


  useEffect(() => {
    const userSlug = localStorage.getItem("userSlug");
    setUserSlug(userSlug); 
  }, [location.pathname]);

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
      setIsLoggedIn(false);
      setUserSlug("");
      navigate("/");
    }
  };

  const navItems = [
    { label: "Events", path: "/events" },
    { label: "My Events", path:userSlug ? `${userSlug}/my-events` : "/" },
    { label: "My RSVPs", path: userSlug ? `/${userSlug}/rsvps` : "/" },
    { label: "Create Events", path: "/create-event" },
    { label: "Profile", path: userSlug ? `/${userSlug}` : "/" },
  ];

  return (
    <>
      <AppBar
        position="static"
        sx={{ backgroundColor: "#f6f6f6", boxShadow: 1 }}
      >
        <Toolbar>
          <Box
            sx={{
              flexGrow: 1,
            }}
          >
            <Typography
              variant="h4"
              component={Link}
              to="/"
              sx={{
                textDecoration: "none",
                fontWeight: "bold",
                fontFamily: "Montserrat",
                color: "#000",
              }}
            >
              <Box component="span" sx={{ color: "#6C63FF" }}>
                E
              </Box>
              vently
            </Typography>
          </Box>

          <Box sx={{ display: { xs: "none", md: "flex" }, gap: 2 }}>
            {navItems.map((item) => (
              <Button
                key={item.label}
                onClick={() => {
                  if (item.label === "Events") {
                    navigate(item.path);
                  }else {
                    if (!isLoggedIn) {
                      setShowAuthModal(true);
                    } else {
                      navigate(item.path);
                    }
                  }
                }}
                sx={{
                  color: "black",
                  fontSize: "1.1rem",
                  textTransform: "none",
                }}
              >
                {item.label}
              </Button>
            ))}
            {isLoggedIn ? (
              <>
                <Button
                  onClick={handleLogout}
                  sx={{
                    backgroundColor: "#533B78",
                    color: "#fff",
                    paddingX: 3,
                    fontSize: "1rem",
                    "&:hover": { backgroundColor: "#3b2654" },
                  }}
                >
                  LogOut
                </Button>
              </>
            ) : (
              <Button
                component={Link}
                onClick={() => {
                  setShowAuthModal(true);
                }}
                sx={{
                  backgroundColor: "#533B78",
                  color: "#fff",
                  paddingX: 3,
                  fontSize: "1rem",
                  "&:hover": { backgroundColor: "#3b2654" },
                }}
              >
                Login
              </Button>
            )}
          </Box>

          <IconButton
            edge="end"
            onClick={toggleDrawer(true)}
            sx={{ display: { xs: "flex", md: "none" }, color: "#533B78" }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer anchor="right" open={drawerOpen} onClose={toggleDrawer(false)}>
        <Box sx={{ width: 250, paddingY: 2 }} role="presentation">
          <List>
            {[
              "Events",
              "My Events",
              "My RSVPs",
              "Create Events",
              "Profile",
            ].map((label) => {
              const path = (() => {
                switch (label) {
                  case "Events":
                    return "/events";
                  case "My Events":
                    return userSlug ? `/${userSlug}/my-events` : "/";
                  case "My RSVPs":
                    return userSlug ? `/${userSlug}/rsvps` : "/";
                  case "Create Events":
                    return "/create-event";
                  case "Profile":
                    return userSlug ? `/${userSlug}` : "/";
                  default:
                    return "/";
                }
              })();

              return (
                <ListItem disablePadding key={label}>
                  <ListItemButton
                    onClick={() => {
                      toggleDrawer(false)();
                      if (
                        !isLoggedIn &&
                        label !== "Events" &&
                        label !== "Create Events"
                      ) {
                        setShowAuthModal(true);
                      } else {
                        navigate(path);
                      }
                    }}
                  >
                    <ListItemText primary={label} />
                  </ListItemButton>
                </ListItem>
              );
            })}

            <ListItem disablePadding>
              <ListItemButton
                onClick={() => {
                  toggleDrawer(false)();
                  isLoggedIn ? handleLogout() : setShowAuthModal(true);
                }}
                sx={{
                  backgroundColor: "#533B78",
                  color: "#fff",
                  "&:hover": { backgroundColor: "#3b2654" },
                }}
              >
                <ListItemText primary={isLoggedIn ? "Log Out" : "Login"} />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Drawer>
      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={(accessToken, returnedUserSlug) => {
          localStorage.setItem("accessToken", accessToken);
          localStorage.setItem("userSlug", returnedUserSlug);
          setUserSlug(returnedUserSlug);
          setShowAuthModal(false);
          setIsLoggedIn(true);
        }}
      />
    </>
  );
}

export default NavBar;
