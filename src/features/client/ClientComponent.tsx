import { useStore } from "entity-storekit";
import {
  EntityList,
  UserRolesEnum,
  type EntityFilterDataHelper,
  type IClientEntity,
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
import ClientFormComponent from "./ClientFormComponent";
import { ClientService } from "./ClientService";

export interface ClientComponentProps {
  entityFilterDataHelper: EntityFilterDataHelper;
  loading?: boolean;
  error?: string | null;
}

export default function ClientComponent({
  entityFilterDataHelper,
  loading = false,
  error = null,
}: ClientComponentProps) {
  const { user } = useAuth();
  const clients = useStore(getAppStore(EntityList.CLIENT));
  const [editing, setEditing] = useState<Nullable<IClientEntity>>(null);
  const [deleteId, setDeleteId] = useState<Nullable<number>>(null);
  const [deleting, setDeleting] = useState(false);

  const canEdit =
    !!user && [UserRolesEnum.OWNER, UserRolesEnum.STAFF].includes(user.role);

  const handleDelete = async () => {
    if (deleteId == null) return;
    setDeleting(true);
    try {
      await ClientService.delete(deleteId);
      toast.success(ToasterMessage.CLIENT_DELETED);
      setDeleteId(null);
    } catch {
      toast.error(ToasterMessage.CLIENT_DELETION_FAILED);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <DataTable
        headers={[
          "Action",
          "Name",
          "Primary Contact",
          "Email",
          "City",
          "State",
          "Country",
          "Created By",
        ]}
        loading={loading}
        error={error}
        isEmpty={clients.length === 0}
        emptyMessage="No clients yet."
      >
        {clients.map((client) => (
          <tr key={client.id} className="hover:bg-slate-50">
            <td className="px-4 py-3">
              {canEdit && (
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" onClick={() => setEditing(client)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => setDeleteId(client.id)}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </td>
            <td className="px-4 py-3 font-medium text-slate-900">{client.name}</td>
            <td className="px-4 py-3 text-slate-600">
              {client.primaryContactName}
              <div className="text-xs text-slate-500">{client.primaryContactNumber}</div>
            </td>
            <td className="px-4 py-3 text-slate-600">{client.primaryContactEmail}</td>
            <td className="px-4 py-3 text-slate-600">{client.city}</td>
            <td className="px-4 py-3 text-slate-600">{client.state}</td>
            <td className="px-4 py-3 text-slate-600">{client.country}</td>
            <td className="px-4 py-3 text-slate-600">
              {client.createdByUser?.name ?? client.createdBy}
            </td>
          </tr>
        ))}
      </DataTable>

      <Modal open={!!editing} title="Edit Client" onClose={() => setEditing(null)}>
        {editing && (
          <ClientFormComponent
            entityFilterDataHelper={entityFilterDataHelper}
            editing={editing}
            onSuccess={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal
        open={deleteId != null}
        title="Delete Client"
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
        <p className="text-sm text-slate-700">
          Are you sure you want to delete this client?
        </p>
      </Modal>
    </>
  );
}
