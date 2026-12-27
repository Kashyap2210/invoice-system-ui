import { useStore } from "entity-storekit";
import {
  EntityList,
  UserRolesEnum,
  type EntityFilterDataHelper,
  type IUserEntity,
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
import UserFormComponent from "./UserFormComponent";
import { UserService } from "./UserService";

export interface UserComponentProps {
  entityFilterDataHelper: EntityFilterDataHelper;
  loading?: boolean;
  error?: string | null;
}

export default function UserComponent({
  entityFilterDataHelper,
  loading = false,
  error = null,
}: UserComponentProps) {
  const { user } = useAuth();
  const users = useStore(getAppStore(EntityList.USER));
  const [editing, setEditing] = useState<Nullable<IUserEntity>>(null);
  const [deleteId, setDeleteId] = useState<Nullable<number>>(null);
  const [deleting, setDeleting] = useState(false);

  const canEdit = !!user && user.role === UserRolesEnum.OWNER;

  const handleDelete = async () => {
    if (deleteId == null) return;
    setDeleting(true);
    try {
      await UserService.delete(deleteId);
      toast.success(ToasterMessage.USER_DELETED);
      setDeleteId(null);
    } catch {
      toast.error(ToasterMessage.USER_DELETION_FAILED);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <DataTable
        headers={["Action", "Name", "Username", "Email ID", "Role", "Contact No", "Created By"]}
        loading={loading}
        error={error}
        isEmpty={users.length === 0}
        emptyMessage="No users yet."
      >
        {users.map((row) => (
          <tr key={row.id} className="hover:bg-slate-50">
            <td className="px-4 py-3">
              {canEdit && (
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" onClick={() => setEditing(row)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => setDeleteId(row.id)}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </td>
            <td className="px-4 py-3 font-medium text-slate-900">{row.name}</td>
            <td className="px-4 py-3 text-slate-600">{row.username}</td>
            <td className="px-4 py-3 text-slate-600">{row.emailId}</td>
            <td className="px-4 py-3 text-slate-600">{row.role}</td>
            <td className="px-4 py-3 text-slate-600">{row.contactNo}</td>
            <td className="px-4 py-3 text-slate-600">
              {row.createdByUser?.name ?? row.createdBy}
            </td>
          </tr>
        ))}
      </DataTable>

      <Modal open={!!editing} title="Edit User" onClose={() => setEditing(null)}>
        {editing && (
          <UserFormComponent
            entityFilterDataHelper={entityFilterDataHelper}
            editing={editing}
            onSuccess={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal
        open={deleteId != null}
        title="Delete User"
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
          Are you sure you want to delete this user?
        </p>
      </Modal>
    </>
  );
}
