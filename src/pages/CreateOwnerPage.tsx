import type { IOrganizationEntity } from "invoice-system-common";
import { useLocation } from "react-router-dom";
import { Card } from "../components/common/Card";
import UserFormComponent from "../features/user/UserFormComponent";

export default function CreateOwnerPage() {
  const { state } = useLocation();
  const organization = state?.organization as IOrganizationEntity | undefined;

  return (
    <Card title="Create Organization Owner">
      <UserFormComponent
        organizationId={organization?.id}
        onSuccess={() => {}}
      />
    </Card>
  );
}
