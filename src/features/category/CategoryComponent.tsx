import {
  EntityList,
  UserRolesEnum,
  type EntityFilterDataHelper,
  type ICategoryEntity,
  type Nullable,
} from "invoice-system-common";
import { useState } from "react";
import { useStore } from "entity-storekit";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Modal } from "../../components/common/Modal";
import { DataTable } from "../../components/common/Table";
import { ToasterMessage } from "../../utils/toaster-messages";
import { getAppStore } from "../../store/app-root-store";
import CategoryFormComponent from "./CategoryFormComponent";
import { CategoryService } from "./CategoryService";

export interface CategoryComponentProps {
  entityFilterDataHelper: EntityFilterDataHelper;
  loading?: boolean;
  error?: string | null;
}

export default function CategoryComponent({
  entityFilterDataHelper,
  loading = false,
  error = null,
}: CategoryComponentProps) {
  const { user } = useAuth();
  const categories = useStore(getAppStore(EntityList.CATEGORY));
  const [editing, setEditing] = useState<Nullable<ICategoryEntity>>(null);
  const [deleteId, setDeleteId] = useState<Nullable<number>>(null);
  const [deleting, setDeleting] = useState(false);

  const canEdit =
    !!user && [UserRolesEnum.OWNER, UserRolesEnum.STAFF].includes(user.role);

  const handleDelete = async () => {
    if (deleteId == null) return;
    setDeleting(true);
    try {
      await CategoryService.delete(deleteId);
      toast.success(ToasterMessage.CATEGORY_DELETED);
      setDeleteId(null);
    } catch {
      toast.error(ToasterMessage.CATEGORY_DELETION_FAILED);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <DataTable
        headers={["Action", "Name", "Description", "Created By", "Created On"]}
        loading={loading}
        error={error}
        isEmpty={categories.length === 0}
        emptyMessage="No categories yet."
      >
        {categories.map((category) => (
          <tr key={category.id} className="hover:bg-slate-50">
            <td className="px-4 py-3">
              {canEdit && (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setEditing(category)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => setDeleteId(category.id)}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </td>
            <td className="px-4 py-3 font-medium text-slate-900">{category.name}</td>
            <td className="px-4 py-3 text-slate-600">{category.description}</td>
            <td className="px-4 py-3 text-slate-600">
              {category.createdByUser?.name ?? category.createdBy}
            </td>
            <td className="px-4 py-3 text-slate-600">
              {new Date(category.createdOn).toLocaleDateString()}
            </td>
          </tr>
        ))}
      </DataTable>

      <Modal
        open={!!editing}
        title="Edit Category"
        onClose={() => setEditing(null)}
      >
        {editing && (
          <CategoryFormComponent
            entityFilterDataHelper={entityFilterDataHelper}
            editing={editing}
            onSuccess={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal
        open={deleteId != null}
        title="Delete Category"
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
          Are you sure you want to delete this category?
        </p>
      </Modal>
    </>
  );
}
