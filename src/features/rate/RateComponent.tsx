import { useStore } from "entity-storekit";
import {
  EntityList,
  UserRolesEnum,
  type EntityFilterDataHelper,
  type IRateEntity,
  type Nullable,
} from "invoice-system-common";
import { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Modal } from "../../components/common/Modal";
import { DataTable } from "../../components/common/Table";
import { ToasterMessage } from "../../utils/toaster-messages";
import { getAppStore } from "../../store/app-root-store";
import { formatDate } from "../../utils/format";
import RateFormComponent from "./RateFormComponent";
import { RateService } from "./RateService";

export interface RateComponentProps {
  entityFilterDataHelper: EntityFilterDataHelper;
  loading?: boolean;
  error?: string | null;
}

export default function RateComponent({
  entityFilterDataHelper,
  loading = false,
  error = null,
}: RateComponentProps) {
  const { user } = useAuth();
  const rates = useStore(getAppStore(EntityList.RATE));
  const [editing, setEditing] = useState<Nullable<IRateEntity>>(null);
  const [deleteId, setDeleteId] = useState<Nullable<number>>(null);
  const [deleting, setDeleting] = useState(false);

  const canEdit =
    !!user && [UserRolesEnum.OWNER, UserRolesEnum.STAFF].includes(user.role);

  const handleDelete = async () => {
    if (deleteId == null) return;
    setDeleting(true);
    try {
      await RateService.delete(deleteId);
      toast.success(ToasterMessage.RATE_DELETED);
      setDeleteId(null);
    } catch {
      toast.error(ToasterMessage.RATE_DELETION_FAILED);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <DataTable
        headers={[
          "Action",
          "Inventory",
          "Rate",
          "Currency",
          "Start Date",
          "End Date",
          "Created On",
        ]}
        loading={loading}
        error={error}
        isEmpty={rates.length === 0}
        emptyMessage="No rates yet."
      >
        {rates.map((rate) => (
          <tr key={rate.id} className="hover:bg-slate-50">
            <td className="px-4 py-3">
              {canEdit && (
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" onClick={() => setEditing(rate)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => setDeleteId(rate.id)}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </td>
            <td className="px-4 py-3 text-slate-900">{rate.inventory?.name ?? rate.inventoryId}</td>
            <td className="px-4 py-3 text-slate-900">{rate.rate}</td>
            <td className="px-4 py-3 text-slate-600">{rate.currency}</td>
            <td className="px-4 py-3 text-slate-600">{formatDate(rate.startDate)}</td>
            <td className="px-4 py-3 text-slate-600">{formatDate(rate.endDate)}</td>
            <td className="px-4 py-3 text-slate-600">
              {new Date(rate.createdOn).toLocaleDateString()}
            </td>
          </tr>
        ))}
      </DataTable>

      <Modal open={!!editing} title="Edit Rate" onClose={() => setEditing(null)}>
        {editing && (
          <RateFormComponent
            entityFilterDataHelper={entityFilterDataHelper}
            editing={editing}
            onSuccess={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal
        open={deleteId != null}
        title="Delete Rate"
        onClose={() => setDeleteId(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button variant="danger" disabled={deleting} onClick={handleDelete}>
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">Are you sure you want to delete this rate?</p>
      </Modal>
    </>
  );
}
