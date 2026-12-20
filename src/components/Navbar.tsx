import LinearProgress from "@mui/material/LinearProgress";
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { UserRolesEnum } from "invoice-system-common";
import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import { useLoading } from "../context/LoadingContext";
import { getInitials } from "../helpers/profile.helpers";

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
  const { user } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);

  const links = useMemo(() => {
    if (!user?.role) return [];
    return navLinksMap[user.role] || [];
  }, [user]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const profilePath =
    user?.role === UserRolesEnum.TOAA
      ? "/superadmin/profile"
      : user?.role === UserRolesEnum.STAFF
        ? "/staff/profile"
        : "/owner/profile";

  const profileButton = (
    <Tooltip title="Profile">
      <IconButton
        aria-label="Profile"
        onClick={() => {
          navigate(profilePath);
          setMobileOpen(false);
        }}
        sx={{ color: "#fff" }}
      >
        <Avatar
          sx={{
            width: 36,
            height: 36,
            bgcolor: "#90caf9",
            color: "#0d1117",
            fontSize: 14,
          }}
        >
          {getInitials(user?.name)}
        </Avatar>
      </IconButton>
    </Tooltip>
  );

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
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 2,
        }}
      >
        {user && profileButton}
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
            {user && profileButton}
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
