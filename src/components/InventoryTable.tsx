import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
} from "@mui/material";
import {
  EntityFilterDataHelper,
  EntityList,
  UserRolesEnum,
  type IInventoryEntity,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";

import { useStore } from "entity-storekit";
import { appRootStore } from "../custom-state-store/app-root-store";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { RegistryService } from "../helpers/registry.service";
import { ToasterMessage } from "../helpers/toaster-messages.enum";
import type { InventoryStore } from "../stores/inventory.store";
import DialogeGenericComponent from "./common/DialougeContent";

export default function InventoryTable() {
  const [editOpen, setEditOpen] = useState(false);
  const [selectedInventory, setSelectedInventory] =
    useState<Nullable<IInventoryEntity>>(null);
  const [deleteId, setDeleteId] = useState<Nullable<number>>(null);
  const { user, accessToken } = useAuth();

  const categoryService = RegistryService.instance.get(EntityList.CATEGORY);

  const inventoryStore: InventoryStore = appRootStore.getStore(
    EntityList.INVENTORY,
  );
  const categoryStore = appRootStore.getStore(EntityList.CATEGORY);

  const inventory: IInventoryEntity[] = useStore(inventoryStore);
  const category = categoryStore.getAll();
  // console.log("inventory", inventory);

  const handleEditClick = (inventory: IInventoryEntity) => {
    setSelectedInventory(inventory);
    setEditOpen(true);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedInventory) return;
    const { name, value } = e.target;
    setSelectedInventory((prev) => prev && { ...prev, [name]: value });
  };

  const handleEditSubmit = async () => {
    if (!selectedInventory) return;
    try {
      const updatedEntity = await api.patch(
        `${getWebBaseUrl()}/inventory/${selectedInventory.id}`,
        { ...selectedInventory },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      setEditOpen(false);
      toast.success(ToasterMessage.INVENTORY_UPDATED);
      inventoryStore.update(selectedInventory.id, updatedEntity.data);
      // await getInventory();
      // inventoryStore.printStore();
    } catch (error) {
      console.error("Failed to update inventory", error);
      toast.error(ToasterMessage.INVENTORY_UPDATE_FAILED);
    }
  };

  const deleteInventory = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`${getWebBaseUrl()}/inventory/${deleteId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      toast.success(ToasterMessage.INVENTORY_DELETED);
      inventoryStore.delete(deleteId);
      setDeleteId(null);
      // inventoryStore.printStore();
    } catch (err) {
      console.error("Failed to delete Inventory", err);
      toast.success(ToasterMessage.INVENTORY_DELETED);
    }
  };

  const getCategoryName = (categoryId: number) => {
    const match = category.find((c) => c.id === categoryId);
    return match ? match.name : "—";
  };

  useEffect(() => {
    const getCategory = async () => {
      const response = await categoryService.search(accessToken!, {});
      const fetchedCategories = new EntityFilterDataHelper(
        response,
      ).getEntityFromList(EntityList.CATEGORY);
      categoryStore.setMany(fetchedCategories);
    };  

    if (category.length === 0) {
      getCategory();
    }
  }, [category.length, categoryService, categoryStore, accessToken]);

  return (
    <div className="p-4 my-4">
      <table className="min-w-full border border-gray-300 rounded-xl overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border-b">Action</th>
            <th className="p-2 border-b">ID</th>
            <th className="text-left p-2 border-b">Name</th>
            <th className="text-left p-2 border-b">Category</th>
            <th className="text-left p-2 border-b">Description</th>
            <th className="text-left p-2 border-b">Created By</th>
            <th className="text-left p-2 border-b">Created On</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map((inventory: IInventoryEntity) => (
            <tr key={inventory.id} className="hover:bg-gray-50">
              <td className="p-2 border-b text-center">
                {user &&
                  [UserRolesEnum.OWNER, UserRolesEnum.STAFF].includes(
                    user.role,
                  ) && (
                    <>
                      <IconButton
                        onClick={() => handleEditClick(inventory)}
                        size="small"
                        color="primary"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteId(inventory.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </>
                  )}
              </td>
              <td className="p-2 border-b">{inventory.id}</td>
              <td className="p-2 border-b">{inventory.name}</td>
              <td className="p-2 border-b">
                {getCategoryName(inventory.categoryId)}
              </td>
              <td className="p-2 border-b">{inventory.description}</td>
              <td className="p-2 border-b">{inventory.createdBy}</td>
              <td className="p-2 border-b">
                {new Date(inventory.createdOn).toLocaleDateString()}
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
        <DialogTitle>Edit Inventory</DialogTitle>
        <DialogeGenericComponent>
          {selectedInventory && (
            <>
              <TextField
                label="Name"
                name="name"
                value={selectedInventory.name}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                select
                label="Category"
                name="categoryId"
                value={selectedInventory.categoryId || ""}
                onChange={(e) =>
                  setSelectedInventory((prev) =>
                    prev
                      ? { ...prev, categoryId: Number(e.target.value) }
                      : prev,
                  )
                }
                fullWidth
                margin="normal"
              >
                {category.map((cat) => (
                  <MenuItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Description"
                name="description"
                value={selectedInventory.description}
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
        <DialogTitle>Delete Inventory</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this Inventory?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={deleteInventory} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
