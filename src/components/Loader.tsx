import { Box, CircularProgress, Typography } from "@mui/material";

const Loader = ({ text = "Loading...", size = 60 }) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        width: "100%",
        bgcolor: "background.default",
        color: "text.primary",
      }}
    >
      <CircularProgress size={size} thickness={4} />
      <Typography
        variant="subtitle1"
        sx={{ mt: 2, fontWeight: 500, opacity: 0.8 }}
      >
        {text}
      </Typography>
    </Box>
  );
};

export default Loader;
