import { useStore } from "entity-storekit";
import {
  EntityList,
  UserRolesEnum,
  type EntityFilterDataHelper,
  type IInventoryEntity,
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
import InventoryFormComponent from "./InventoryFormComponent";
import { InventoryService } from "./InventoryService";

export interface InventoryComponentProps {
  entityFilterDataHelper: EntityFilterDataHelper;
  loading?: boolean;
  error?: string | null;
}

export default function InventoryComponent({
  entityFilterDataHelper,
  loading = false,
  error = null,
}: InventoryComponentProps) {
  const { user } = useAuth();
  const inventories = useStore(getAppStore(EntityList.INVENTORY));
  const [editing, setEditing] = useState<Nullable<IInventoryEntity>>(null);
  const [deleteId, setDeleteId] = useState<Nullable<number>>(null);
  const [deleting, setDeleting] = useState(false);

  const canEdit =
    !!user && [UserRolesEnum.OWNER, UserRolesEnum.STAFF].includes(user.role);

  const handleDelete = async () => {
    if (deleteId == null) return;
    setDeleting(true);
    try {
      await InventoryService.delete(deleteId);
      toast.success(ToasterMessage.INVENTORY_DELETED);
      setDeleteId(null);
    } catch {
      toast.error(ToasterMessage.INVENTORY_DELETION_FAILED);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <DataTable
        headers={["Action", "ID", "Name", "Category", "Description", "Created By", "Created On"]}
        loading={loading}
        error={error}
        isEmpty={inventories.length === 0}
        emptyMessage="No inventory items yet."
      >
        {inventories.map((inventory) => (
          <tr key={inventory.id} className="hover:bg-slate-50">
            <td className="px-4 py-3">
              {canEdit && (
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" onClick={() => setEditing(inventory)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => setDeleteId(inventory.id)}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </td>
            <td className="px-4 py-3 text-slate-600">{inventory.id}</td>
            <td className="px-4 py-3 font-medium text-slate-900">{inventory.name}</td>
            <td className="px-4 py-3 text-slate-600">{inventory.category?.name ?? "—"}</td>
            <td className="px-4 py-3 text-slate-600">{inventory.description}</td>
            <td className="px-4 py-3 text-slate-600">
              {inventory.createdByUser?.name ?? inventory.createdBy}
            </td>
            <td className="px-4 py-3 text-slate-600">
              {new Date(inventory.createdOn).toLocaleDateString()}
            </td>
          </tr>
        ))}
      </DataTable>

      <Modal open={!!editing} title="Edit Inventory" onClose={() => setEditing(null)}>
        {editing && (
          <InventoryFormComponent
            entityFilterDataHelper={entityFilterDataHelper}
            editing={editing}
            onSuccess={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal
        open={deleteId != null}
        title="Delete Inventory"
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
          Are you sure you want to delete this inventory item?
        </p>
      </Modal>
    </>
  );
}
