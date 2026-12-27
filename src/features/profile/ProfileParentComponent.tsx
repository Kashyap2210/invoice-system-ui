import {
  UserRolesEnum,
  type IOrganizationEntity,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Modal } from "../../components/common/Modal";
import { Spinner } from "../../components/common/States";
import { AuthService } from "../auth/AuthService";
import ProfileComponent from "./ProfileComponent";
import ProfileFormComponent from "./ProfileFormComponent";

export default function ProfileParentComponent() {
  const {
    user,
    organization,
    organizationDetails,
    setOrganizationDetails,
    token,
    logout,
  } = useAuth();
  const navigate = useNavigate();
  const [loadingOrganization, setLoadingOrganization] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const fetchedOrgIdRef = useRef<Nullable<number>>(null);

  const canViewOrganization =
    user?.role === UserRolesEnum.OWNER || user?.role === UserRolesEnum.TOAA;

  useEffect(() => {
    const organizationId = user?.organizationId;
    if (!canViewOrganization || !organizationId || !token) return;
    if (organizationDetails?.id === organizationId) return;
    // Prevents StrictMode's double effect invocation and re-render churn from
    // issuing duplicate requests for the same organization.
    if (fetchedOrgIdRef.current === organizationId) return;
    fetchedOrgIdRef.current = organizationId;

    setLoadingOrganization(true);
    AuthService.fetchOrganizationDetails(organizationId)
      .then((details) => {
        if (details) setOrganizationDetails(details);
      })
      .catch((err) => {
        fetchedOrgIdRef.current = null;
        console.error("Failed to load organization details", err);
      })
      .finally(() => setLoadingOrganization(false));
  }, [
    canViewOrganization,
    organizationDetails?.id,
    setOrganizationDetails,
    token,
    user?.organizationId,
  ]);

  if (!user) {
    return <p className="p-4 text-sm text-slate-600">No user is signed in.</p>;
  }

  if (loadingOrganization && !organizationDetails && !organization) {
    return <Spinner label="Loading organization details..." />;
  }

  const displayedOrganization: Nullable<IOrganizationEntity> =
    organizationDetails ?? organization;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <ProfileComponent user={user} organization={displayedOrganization} />

      <div className="mx-auto mt-6 flex max-w-3xl gap-3">
        {canViewOrganization && (
          <Button
            variant="secondary"
            disabled={!displayedOrganization}
            onClick={() => setEditOpen(true)}
          >
            Edit Organization Details
          </Button>
        )}
        <Button variant="danger" onClick={handleLogout}>
          Logout
        </Button>
      </div>

      <Modal
        open={editOpen}
        title="Edit Organization Details"
        onClose={() => setEditOpen(false)}
      >
        <ProfileFormComponent
          organization={displayedOrganization}
          onSuccess={() => setEditOpen(false)}
          onCancel={() => setEditOpen(false)}
        />
      </Modal>
    </>
  );
}
