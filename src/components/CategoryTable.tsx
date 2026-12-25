import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";
import { useStore } from "entity-storekit";
import {
  CategoryModel,
  EntityList,
  UserRolesEnum,
  type Nullable,
} from "invoice-system-common";
import { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";
import { appRootStore } from "../custom-state-store/app-root-store";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { ToasterMessage } from "../helpers/toaster-messages.enum";
import type { IEntityFilterDataHelper } from "../interfaces/props/entitiy-filter-data-helper.props.interface";
import DialogeGenericComponent from "./common/DialougeContent";

export default function CategoryTable({
  entityFilterDataHelper,
}: IEntityFilterDataHelper) {
  const [editOpen, setEditOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<Nullable<CategoryModel>>(null);
  const [deleteId, setDeleteId] = useState<Nullable<number>>(null);

  const { user, accessToken } = useAuth();

  const categoryStore = appRootStore.getStore(EntityList.CATEGORY);
  const category = useStore(categoryStore);

  const handleEditClick = (category: CategoryModel) => {
    setSelectedCategory(category);
    setEditOpen(true);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedCategory) return;
    const { name, value } = e.target;
    setSelectedCategory((prev) =>
      prev
        ? CategoryModel.populateFromEntity({ ...prev, [name]: value })
        : prev,
    );
  };

  const handleEditSubmit = async () => {
    if (!selectedCategory) return;
    try {
      const updatedResponse = await api.patch(
        `${getWebBaseUrl()}/category/${selectedCategory.id}`,
        selectedCategory.toEntity(),
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      toast.success(ToasterMessage.CATEGORY_UPDATED);
      setEditOpen(false);
      categoryStore.update(
        selectedCategory.id,
        entityFilterDataHelper.mergeEntity(
          EntityList.CATEGORY,
          updatedResponse.data,
        ),
      );
    } catch (error) {
      console.error("Failed to update category", error);
      toast.error(ToasterMessage.CATEGORY_UPDATE_FAILED);
    }
  };

  const deleteCategory = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`${getWebBaseUrl()}/category/${deleteId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      toast.success(ToasterMessage.CATEGORY_DELETED);
      categoryStore.delete(deleteId);
      setDeleteId(null);
    } catch (err) {
      console.error("Failed to delete category", err);
      toast.error(ToasterMessage.CATEGORY_DELETION_FAILED);
    }
  };

  return (
    <div className="p-4 my-4">
      <table className="min-w-full border border-gray-300 rounded-xl overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border-b">Action</th>
            <th className="text-left p-2 border-b">Name</th>
            <th className="text-left p-2 border-b">Description</th>
            <th className="text-left p-2 border-b">Created By</th>
            <th className="text-left p-2 border-b">Created On</th>
          </tr>
        </thead>
        <tbody>
          {category.map((category) => (
            <tr key={category.id} className="hover:bg-gray-50">
              <td className="p-2 border-b text-center">
                {user &&
                  [UserRolesEnum.OWNER, UserRolesEnum.STAFF].includes(
                    user.role,
                  ) && (
                    <>
                      <IconButton
                        onClick={() => handleEditClick(category)}
                        size="small"
                        color="primary"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteId(category.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </>
                  )}
              </td>
              <td className="p-2 border-b">{category.name}</td>
              <td className="p-2 border-b">{category.description}</td>
              <td className="p-2 border-b">
                {category.createdByUser?.name ?? category.createdBy}
              </td>

              <td className="p-2 border-b">
                {new Date(category.createdOn).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Edit Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              minHeight: "70vh", // increases dialog height
            },
          },
        }}
      >
        <DialogTitle>Edit Category</DialogTitle>
        <DialogeGenericComponent>
          {selectedCategory && (
            <>
              <TextField
                label="Name"
                name="name"
                value={selectedCategory.name}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Description"
                name="description"
                value={selectedCategory.description}
                onChange={handleEditChange}
                fullWidth
              />
            </>
          )}
        </DialogeGenericComponent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            color="primary"
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Category</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this Category?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={deleteCategory} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
