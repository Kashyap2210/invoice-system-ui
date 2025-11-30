import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Typography,
} from "@mui/material";
import type { IOrganizationEntity } from "invoice-system-common";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../helpers/axiosInstance";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

const OrganizationApprovalPending: React.FC = () => {
  const { state } = useLocation();
  const organization = state?.organization as IOrganizationEntity;
  const [status, setStatus] = useState(organization?.status);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        setLoading(true);
        const res = await api.get<IOrganizationEntity>(
          `${API_BASE}/organization/${organization.id}`
        );
        setStatus(res.data.status);
      } catch (err) {
        console.error("Error checking organization status", err);
      } finally {
        setLoading(false);
      }
    }, 10000); // poll every 10s

    return () => clearInterval(interval);
  }, [organization.id]);

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="80vh"
    >
      <Card sx={{ maxWidth: 500, p: 3, textAlign: "center" }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Organization Approval Pending
          </Typography>

          <Typography variant="body1" color="text.secondary" mb={2}>
            Your organization <strong>{organization.name}</strong> is currently
            under review.
          </Typography>

          <Typography variant="body2" mb={3}>
            Please wait while our team verifies your information. This page will
            automatically update once your organization’s status changes.
          </Typography>

          {loading ? (
            <CircularProgress size={30} />
          ) : (
            <Typography variant="body1" sx={{ mt: 2 }}>
              Current Status: <strong>{status}</strong>
            </Typography>
          )}
        </CardContent>
        <Link to={"/"}>
          <Button>Go To Homepage</Button>
        </Link>
      </Card>
    </Box>
  );
};

export default OrganizationApprovalPending;
