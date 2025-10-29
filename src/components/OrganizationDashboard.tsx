import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import axios from "axios";
import {
  OrganizationActionEnum,
  OrganizationStatusEnum,
  type IOrganizationSearchResponse,
} from "invoice-system-common";
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

const statusColorMap: Record<OrganizationStatusEnum, string> = {
  [OrganizationStatusEnum.PENDING]: "#fbc02d",
  [OrganizationStatusEnum.APPROVED]: "#2e7d32",
  [OrganizationStatusEnum.REJECTED]: "#d32f2f",
  [OrganizationStatusEnum.SUSPENDED]: "#f57c00",
  [OrganizationStatusEnum.DELETED]: "#9e9e9e",
};

const OrganizationDashboard: React.FC = () => {
  console.log(1);
  const [organizations, setOrganizations] = useState<
    IOrganizationSearchResponse[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const { accessToken } = useAuth();

  const fetchOrganizations = async () => {
    setLoading(true);
    try {
      const res = await axios.post<IOrganizationSearchResponse[]>(
        `${API_BASE}/organization/search`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      setOrganizations(res.data);
    } catch (err) {
      console.error("Failed to load organizations", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const handleAction = async (id: number, action: OrganizationActionEnum) => {
    setActionLoading(id);
    try {
      await axios.patch(
        `${API_BASE}/organization/${id}`,
        { action },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      await fetchOrganizations();
    } catch (err) {
      console.error(`Failed to ${action} organization`, err);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={6}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Organization Dashboard
      </Typography>

      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>City</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Users</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {organizations.map((org) => (
                  <TableRow key={org.id}>
                    <TableCell>{org.id}</TableCell>
                    <TableCell>{org.name}</TableCell>
                    <TableCell>{org.email}</TableCell>
                    <TableCell>{org.city}</TableCell>
                    <TableCell>
                      <span
                        style={{
                          color: "white",
                          backgroundColor: statusColorMap[org.status],
                          padding: "4px 10px",
                          borderRadius: "8px",
                          fontSize: "0.85rem",
                        }}
                      >
                        {org.status.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell>{org.users?.length || 0}</TableCell>
                    <TableCell align="center">
                      {org.status === OrganizationStatusEnum.PENDING && (
                        <>
                          <Button
                            variant="contained"
                            color="success"
                            size="small"
                            sx={{ mr: 1 }}
                            disabled={actionLoading === org.id}
                            onClick={() =>
                              handleAction(
                                org.id,
                                OrganizationActionEnum.APPROVE
                              )
                            }
                          >
                            {actionLoading === org.id ? (
                              <CircularProgress size={18} color="inherit" />
                            ) : (
                              "Approve"
                            )}
                          </Button>
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            onClick={() =>
                              handleAction(
                                org.id,
                                OrganizationActionEnum.REJECT
                              )
                            }
                            disabled={actionLoading === org.id}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      {org.status === OrganizationStatusEnum.APPROVED && (
                        <Button
                          variant="outlined"
                          color="warning"
                          size="small"
                          onClick={() =>
                            handleAction(org.id, OrganizationActionEnum.SUSPEND)
                          }
                          disabled={actionLoading === org.id}
                        >
                          Suspend
                        </Button>
                      )}
                      {org.status === OrganizationStatusEnum.SUSPENDED && (
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          onClick={() =>
                            handleAction(org.id, OrganizationActionEnum.APPROVE)
                          }
                          disabled={actionLoading === org.id}
                        >
                          Re-Activate
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default OrganizationDashboard;
