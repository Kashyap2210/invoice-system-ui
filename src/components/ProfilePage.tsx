import EditIcon from "@mui/icons-material/Edit";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogTitle,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  EntityList,
  OrganizationModel,
  UserRolesEnum,
  type IOrganizationEntity,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import {
  formatAddress,
  getInitials,
  normalizeAddress,
} from "../helpers/profile.helpers";
import { RegistryService } from "../helpers/registry.service";
import { ToasterMessage } from "../helpers/toaster-messages.enum";
import DialogeGenericComponent from "./common/DialougeContent";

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

const EDITABLE_ORGANIZATION_FIELDS = [
  "name",
  "responsiblePersonName",
  "primaryContactNo",
  "secondaryContactNo",
  "email",
  "address",
  "city",
  "zipcode",
  "state",
  "country",
  "gstNumber",
  "accountNumber",
  "ifscCode",
] as const;

type EditableOrganizationField = (typeof EDITABLE_ORGANIZATION_FIELDS)[number];
type OrganizationEditForm = Record<EditableOrganizationField, string>;

const toEditForm = (
  organization: IOrganizationEntity,
): OrganizationEditForm => ({
  name: organization.name ?? "",
  responsiblePersonName: organization.responsiblePersonName ?? "",
  primaryContactNo: organization.primaryContactNo ?? "",
  secondaryContactNo: organization.secondaryContactNo ?? "",
  email: organization.email ?? "",
  address: normalizeAddress(organization.address),
  city: organization.city ?? "",
  zipcode: organization.zipcode ?? "",
  state: organization.state ?? "",
  country: organization.country ?? "",
  gstNumber: organization.gstNumber ?? "",
  accountNumber: organization.accountNumber ?? "",
  ifscCode: organization.ifscCode ?? "",
});

const ProfilePage = () => {
  const {
    user,
    organization,
    organizationDetails,
    setOrganizationDetails,
    accessToken,
    logOut,
  } = useAuth();
  const navigate = useNavigate();
  const [loadingOrganization, setLoadingOrganization] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] =
    useState<Nullable<OrganizationEditForm>>(null);
  const [savingOrganization, setSavingOrganization] = useState(false);

  const canViewOrganization =
    user?.role === UserRolesEnum.OWNER || user?.role === UserRolesEnum.TOAA;
  const canEditOrganization =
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
          EntityList.ORGANIZATION,
        );
        const results = await organizationService.search(token, {
          id: [organizationId],
        });
        if (!cancelled && results[0]) {
          const { users: _users, ...organizationEntity } = results[0];
          setOrganizationDetails(
            OrganizationModel.populateFromEntity(organizationEntity),
          );
        }
      } catch (error) {
        console.error("Failed to load organization details", error);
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
  }, [accessToken, canViewOrganization, user?.organizationId]);

  const displayedOrganization = organizationDetails ?? organization;

  const handleLogout = () => {
    logOut();
    navigate("/login");
  };

  const handleOpenEdit = () => {
    if (!displayedOrganization) return;
    setEditForm(toEditForm(displayedOrganization));
    setEditOpen(true);
  };

  const handleEditChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setEditForm((previous) =>
      previous ? { ...previous, [name]: value } : previous,
    );
  };

  const handleEditSubmit = async () => {
    if (!editForm || !displayedOrganization || !accessToken) return;
    setSavingOrganization(true);
    try {
      const response = await api.patch<IOrganizationEntity>(
        `${getWebBaseUrl()}/organization/${displayedOrganization.id}`,
        editForm,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      setOrganizationDetails(
        OrganizationModel.populateFromEntity(response.data),
      );
      setEditOpen(false);
      toast.success(ToasterMessage.ORGANIZATION_UPDATED);
    } catch (error) {
      console.error("Failed to update organization details", error);
      toast.error(ToasterMessage.ORGANIZATION_UPDATE_FAILED);
    } finally {
      setSavingOrganization(false);
    }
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
          <Detail
            label="Responsible Person"
            value={user.isResponsiblePerson ? "Yes" : "No"}
          />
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
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography variant="h6" gutterBottom>
                Organization
              </Typography>
              {canEditOrganization && (
                <Button
                  size="small"
                  startIcon={<EditIcon />}
                  onClick={handleOpenEdit}
                  disabled={!displayedOrganization}
                >
                  Edit
                </Button>
              )}
            </Stack>
            {loadingOrganization && !displayedOrganization ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                <CircularProgress />
              </Box>
            ) : displayedOrganization ? (
              <>
                <Detail label="Name" value={displayedOrganization.name} />
                <Detail
                  label="Responsible Person"
                  value={displayedOrganization.responsiblePersonName}
                />
                <Detail
                  label="Primary Contact"
                  value={displayedOrganization.primaryContactNo}
                />
                <Detail
                  label="Secondary Contact"
                  value={displayedOrganization.secondaryContactNo}
                />
                <Detail label="Email" value={displayedOrganization.email} />
                <Detail
                  label="Address"
                  value={formatAddress([
                    displayedOrganization.address,
                    displayedOrganization.city,
                    displayedOrganization.zipcode,
                    displayedOrganization.state,
                    displayedOrganization.country,
                  ])}
                />
                <Detail label="GST No" value={displayedOrganization.gstNumber} />
                <Detail
                  label="Account No"
                  value={displayedOrganization.accountNumber}
                />
                <Detail
                  label="IFSC Code"
                  value={displayedOrganization.ifscCode}
                />
                <Detail label="Status" value={displayedOrganization.status} />
              </>
            ) : (
              <Typography color="text.secondary">
                Organization details are not available.
              </Typography>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Edit Organization Details</DialogTitle>
        <DialogeGenericComponent>
          {EDITABLE_ORGANIZATION_FIELDS.map((field) => (
            <TextField
              key={field}
              fullWidth
              name={field}
              label={field
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, (character) => character.toUpperCase())}
              value={editForm?.[field] ?? ""}
              onChange={handleEditChange}
            />
          ))}
        </DialogeGenericComponent>
        <DialogActions>
          <Button
            onClick={() => setEditOpen(false)}
            disabled={savingOrganization}
          >
            Cancel
          </Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            disabled={savingOrganization}
          >
            {savingOrganization ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Box>
        <Button variant="contained" color="error" onClick={handleLogout}>
          Logout
        </Button>
      </Box>
    </Box>
  );
};

export default ProfilePage;
