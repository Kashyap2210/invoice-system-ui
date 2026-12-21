import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import {
  EntityList,
  UserRolesEnum,
  type IOrganizationEntity,
} from "invoice-system-common";
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import { formatAddress, getInitials } from "../helpers/profile.helpers";
import { RegistryService } from "../helpers/registry.service";

const Detail = ({ label, value }: { label: string; value?: ReactNode }) => (
  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
    <Typography sx={{ fontWeight: 600, minWidth: 160 }}>{label}:</Typography>
    <Typography
      sx={{ color: value === undefined ? "text.secondary" : "text.primary" }}
    >
      {value ?? "-"}
    </Typography>
  </Box>
);

const ProfilePage = () => {
  const { user, organization, accessToken, logOut } = useAuth();
  const navigate = useNavigate();
  const [organizationDetails, setOrganizationDetails] =
    useState<IOrganizationEntity | null>(null);
  const [loadingOrganization, setLoadingOrganization] = useState(false);

  const canViewOrganization =
    user?.role === UserRolesEnum.OWNER || user?.role === UserRolesEnum.TOAA;

  useEffect(() => {
    const organizationId = user?.organizationId;
    if (!canViewOrganization || !organizationId || !accessToken) {
      return;
    }

    const token = accessToken;
    let cancelled = false;

    const fetchOrganization = async () => {
      setLoadingOrganization(true);
      try {
        const organizationService = RegistryService.instance.get(
          EntityList.ORGANIZATION
        );
        const results = await organizationService.search(token, {
          id: [organizationId],
        });
        if (!cancelled) {
          setOrganizationDetails(results[0] ?? organization);
        }
      } catch (error) {
        console.error("Failed to load organization details", error);
        if (!cancelled) {
          setOrganizationDetails(organization);
        }
      } finally {
        if (!cancelled) {
          setLoadingOrganization(false);
        }
      }
    };

    fetchOrganization();

    return () => {
      cancelled = true;
    };
  }, [accessToken, canViewOrganization, organization, user?.organizationId]);

  const handleLogout = () => {
    logOut();
    navigate("/login");
  };

  if (!user) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>No user is signed in.</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        maxWidth: 900,
        mx: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 3,
      }}
    >
      <Card>
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar
              sx={{
                bgcolor: "#0d1117",
                color: "#90caf9",
                width: 64,
                height: 64,
                fontSize: 24,
              }}
            >
              {getInitials(user.name)}
            </Avatar>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {user.name}
              </Typography>
              <Typography color="text.secondary">{user.role}</Typography>
            </Box>
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h6" gutterBottom>
            User Profile
          </Typography>
          <Detail label="Username" value={user.username} />
          <Detail label="Role" value={user.role} />
          <Detail label="Contact No" value={user.contactNo} />
          <Detail label="Email" value={user.emailId} />
          <Detail label="Responsible Person" value={user.isResponsiblePerson ? "Yes" : "No"} />
          <Detail
            label="Address"
            value={formatAddress([
              user.address,
              user.city,
              user.state,
              user.zipCode,
              user.country,
            ])}
          />
        </CardContent>
      </Card>

      {canViewOrganization && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Organization
            </Typography>
            {loadingOrganization && !organizationDetails ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                <CircularProgress />
              </Box>
            ) : organizationDetails ? (
              <>
                <Detail label="Name" value={organizationDetails.name} />
                <Detail
                  label="Responsible Person"
                  value={organizationDetails.responsiblePersonName}
                />
                <Detail
                  label="Primary Contact"
                  value={organizationDetails.primaryContactNo}
                />
                <Detail
                  label="Secondary Contact"
                  value={organizationDetails.secondaryContactNo}
                />
                <Detail label="Email" value={organizationDetails.email} />
                <Detail
                  label="Address"
                  value={formatAddress([
                    organizationDetails.address,
                    organizationDetails.city,
                    organizationDetails.zipcode,
                    organizationDetails.state,
                    organizationDetails.country,
                  ])}
                />
                <Detail label="GST No" value={organizationDetails.gstNumber} />
                <Detail
                  label="Account No"
                  value={organizationDetails.accountNumber}
                />
                <Detail label="IFSC Code" value={organizationDetails.ifscCode} />
                <Detail label="Status" value={organizationDetails.status} />
              </>
            ) : (
              <Typography color="text.secondary">
                Organization details are not available.
              </Typography>
            )}
          </CardContent>
        </Card>
      )}

      <Box>
        <Button variant="contained" color="error" onClick={handleLogout}>
          Logout
        </Button>
      </Box>
    </Box>
  );
};

export default ProfilePage;
