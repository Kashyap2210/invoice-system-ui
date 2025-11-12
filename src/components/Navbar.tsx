import LinearProgress from "@mui/material/LinearProgress";
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import {
  AppBar,
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import { UserRolesEnum } from "invoice-system-common";
import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import { useLoading } from "../context/LoadingContext";

const navLinksMap: Record<UserRolesEnum, { path: string; label: string }[]> = {
  [UserRolesEnum.TOAA]: [{ path: "/superadmin", label: "Organizations" }],

  [UserRolesEnum.OWNER]: [
    // { path: "/", label: "Dashboard" },
    { path: "/owner/users", label: "Users" },
    { path: "/owner/category", label: "Category" },
    { path: "/owner/inventory", label: "Inventory" },
    { path: "/owner/rates", label: "Rates" },
    { path: "/owner/clients", label: "Clients" },
    { path: "/owner/billings", label: "Billings" },
  ],

  [UserRolesEnum.STAFF]: [
    { path: "/staff", label: "Inventory" },
    { path: "/staff/category", label: "Category" },
    { path: "/staff/rates", label: "Rates" },
  ],
};

const Navbar = () => {
  const { loading } = useLoading();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logOut } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);

  const links = useMemo(() => {
    if (!user?.role) return [];
    return navLinksMap[user.role] || [];
  }, [user]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    logOut();
    navigate("/login"); // redirect to login page after logout
  };

  const drawer = (
    <Box
      onClick={handleDrawerToggle}
      sx={{
        textAlign: "center",
        backgroundColor: "#121212",
        color: "#fff",
        height: "100%",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "flex-end", p: 2 }}>
        <IconButton onClick={handleDrawerToggle} sx={{ color: "white" }}>
          <CloseIcon />
        </IconButton>
      </Box>
      <List>
        {links.map((link) => (
          <ListItem key={link.path} disablePadding>
            <ListItemButton
              component={Link}
              to={link.path}
              sx={{
                textAlign: "center",
                color: location.pathname === link.path ? "#90caf9" : "inherit",
              }}
            >
              <ListItemText primary={link.label} />
            </ListItemButton>
          </ListItem>
        ))}
        <ListItem disablePadding>
          <ListItemButton
            onClick={handleLogout}
            sx={{ textAlign: "center", color: "inherit" }}
          >
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>

        {/* {user && (
          <ListItem disablePadding>
            <ListItemButton
              onClick={handleLogout}
              sx={{ textAlign: "center", color: "inherit" }}
            >
              <ListItemText primary="Logout" />
            </ListItemButton>
          </ListItem>
        )} */}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          backgroundColor: "#0d1117",
          boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
        }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{
              flexGrow: 1,
              textDecoration: "none",
              color: "#90caf9",
              fontWeight: "bold",
            }}
          >
            InvoiceSystem
          </Typography>

          {/* Desktop Menu */}
          <Box sx={{ display: { xs: "none", md: "flex" }, gap: 2 }}>
            {links.map((link) => (
              <Button
                key={link.path}
                component={Link}
                to={link.path}
                sx={{
                  color: location.pathname === link.path ? "#90caf9" : "#fff",
                  borderBottom:
                    location.pathname === link.path
                      ? "2px solid #90caf9"
                      : "2px solid transparent",
                  textTransform: "none",
                }}
              >
                {link.label}
              </Button>
            ))}
            <Button
              onClick={handleLogout}
              sx={{
                color: "#fff",
                textTransform: "none",
              }}
            >
              Logout
            </Button>
          </Box>

          {/* Mobile Menu Button */}
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ display: { md: "none" } }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
        {loading && (
          <LinearProgress
            sx={{
              position: "absolute",
              bottom: 0,
              left: 0,
              width: "100%",
              height: 3,
              backgroundColor: "transparent",
              "& .MuiLinearProgress-bar": {
                backgroundColor: "#ff0000", // 🔴 YouTube red
              },
            }}
          />
        )}
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: 250 },
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default Navbar;
