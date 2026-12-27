import {
  OrganizationActionEnum,
  OrganizationStatusEnum,
  type IOrganizationSearchResponse,
  type Nullable,
} from "invoice-system-common";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "../../components/common/Button";
import { DataTable } from "../../components/common/Table";
import { ToasterMessage } from "../../utils/toaster-messages";
import { OrganizationService } from "./OrganizationService";

const statusClasses: Record<OrganizationStatusEnum, string> = {
  [OrganizationStatusEnum.PENDING]: "bg-amber-100 text-amber-800",
  [OrganizationStatusEnum.APPROVED]: "bg-emerald-100 text-emerald-800",
  [OrganizationStatusEnum.REJECTED]: "bg-red-100 text-red-800",
  [OrganizationStatusEnum.SUSPENDED]: "bg-orange-100 text-orange-800",
  [OrganizationStatusEnum.DELETED]: "bg-slate-100 text-slate-600",
};

export default function OrganizationDashboardComponent() {
  const [organizations, setOrganizations] = useState<IOrganizationSearchResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<Nullable<number>>(null);

  const fetchOrganizations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOrganizations(await OrganizationService.searchAll());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch organizations",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  const handleAction = async (id: number, action: OrganizationActionEnum) => {
    setActionLoading(id);
    try {
      await OrganizationService.applyAction(id, action);
      toast.success(ToasterMessage.ORGANIZATION_UPDATED);
      await fetchOrganizations();
    } catch {
      toast.error(ToasterMessage.ORGANIZATION_UPDATE_FAILED);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold text-slate-900">
        Organization Dashboard
      </h1>
      <DataTable
        headers={["ID", "Name", "Email", "City", "Status", "Users", "Actions"]}
        loading={loading}
        error={error}
        isEmpty={organizations.length === 0}
        emptyMessage="No organizations found."
      >
        {organizations.map((org) => (
          <tr key={org.id} className="hover:bg-slate-50">
            <td className="px-4 py-3 text-slate-600">{org.id}</td>
            <td className="px-4 py-3 font-medium text-slate-900">{org.name}</td>
            <td className="px-4 py-3 text-slate-600">{org.email}</td>
            <td className="px-4 py-3 text-slate-600">{org.city}</td>
            <td className="px-4 py-3">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[org.status] ?? "bg-slate-100 text-slate-600"}`}
              >
                {org.status.toUpperCase()}
              </span>
            </td>
            <td className="px-4 py-3 text-slate-600">{org.users?.length || 0}</td>
            <td className="px-4 py-3">
              <div className="flex flex-wrap gap-2">
                {org.status === OrganizationStatusEnum.PENDING && (
                  <>
                    <Button
                      variant="primary"
                      disabled={actionLoading === org.id}
                      onClick={() =>
                        handleAction(org.id, OrganizationActionEnum.APPROVE)
                      }
                      className="text-xs"
                    >
                      Approve
                    </Button>
                    <Button
                      variant="danger"
                      disabled={actionLoading === org.id}
                      onClick={() =>
                        handleAction(org.id, OrganizationActionEnum.REJECT)
                      }
                      className="text-xs"
                    >
                      Reject
                    </Button>
                  </>
                )}
                {org.status === OrganizationStatusEnum.APPROVED && (
                  <Button
                    variant="secondary"
                    disabled={actionLoading === org.id}
                    onClick={() =>
                      handleAction(org.id, OrganizationActionEnum.SUSPEND)
                    }
                    className="text-xs"
                  >
                    Suspend
                  </Button>
                )}
                {org.status === OrganizationStatusEnum.SUSPENDED && (
                  <Button
                    variant="primary"
                    disabled={actionLoading === org.id}
                    onClick={() =>
                      handleAction(org.id, OrganizationActionEnum.APPROVE)
                    }
                    className="text-xs"
                  >
                    Re-Activate
                  </Button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
