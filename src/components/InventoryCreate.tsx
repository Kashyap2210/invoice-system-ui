import { Box, Button, MenuItem, TextField } from "@mui/material";
import { type AxiosResponse } from "axios";
import { EntityList, type IInventoryEntity } from "invoice-system-common";
import { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";
import { appRootStore } from "../custom-state-store/app-root-store";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { ToasterMessage } from "../helpers/toaster-messages.enum";
import type { IEntityFilterDataHelper } from "../interfaces/props/entitiy-filter-data-helper.props.interface";
import type { InventoryStore } from "../stores/inventory.store";

export default function InventoryCreateForm({
  entityFilterDataHelper,
}: IEntityFilterDataHelper) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: 0,
  });
  const { accessToken } = useAuth();

  const inventoryStore: InventoryStore = appRootStore.getStore(
    EntityList.INVENTORY,
  );

  const category =
    entityFilterDataHelper.getEntityFromList(EntityList.CATEGORY);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      // console.log("formData", formData);
      const newInventory: AxiosResponse<IInventoryEntity> = await api.post(
        `${getWebBaseUrl()}/inventory`,
        { ...formData, categoryId: Number(formData.categoryId) },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      toast.success(ToasterMessage.INVENTORY_CREATED);
      inventoryStore.set(
        entityFilterDataHelper.mergeEntity(
          EntityList.INVENTORY,
          newInventory.data,
        ),
      );
      setFormData({
        name: "",
        description: "",
        categoryId: 0,
      });
    } catch (error) {
      console.error("Failed to create inventory", error);
      toast.error(ToasterMessage.INVENTORY_CREATION_FAILED);
    }
  };

  return (
    <Box display="flex" flexDirection="column" gap={2} mb={4}>
      <TextField
        label="Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
      />
      <TextField
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
      />
      <TextField
        select
        label="Category"
        name="categoryId"
        value={formData.categoryId || ""}
        onChange={handleChange}
        fullWidth
        margin="normal"
      >
        {category.map((cat) => (
          <MenuItem key={cat.id} value={cat.id}>
            {cat.name}
          </MenuItem>
        ))}
      </TextField>

      <Button variant="contained" color="primary" onClick={handleSubmit}>
        Create
      </Button>
    </Box>
  );
}
