import { Box, Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0d1117",
        color: "#fff",
        textAlign: "center",
        gap: 4,
      }}
    >
      <Typography variant="h3" sx={{ fontWeight: "bold", color: "#90caf9" }}>
        Welcome to Invoice System
      </Typography>
      <Typography variant="h6" sx={{ maxWidth: 500, opacity: 0.8 }}>
        Simplify billing, manage inventory, and streamline your organization’s
        invoicing workflow.
      </Typography>

      <Box sx={{ display: "flex", gap: 2 }}>
        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={() => navigate("/login")}
          sx={{ textTransform: "none" }}
        >
          Login
        </Button>

        <Button
          variant="outlined"
          color="primary"
          size="large"
          onClick={() => navigate("/signup")}
          sx={{
            textTransform: "none",
            borderColor: "#90caf9",
            color: "#90caf9",
          }}
        >
          Sign Up (Organization)
        </Button>
      </Box>
    </Box>
  );
}
