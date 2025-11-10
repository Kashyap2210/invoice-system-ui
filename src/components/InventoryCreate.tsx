import { Box, Button, MenuItem, TextField } from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import { EntityList, type IInventoryEntity } from "invoice-system-common";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { appRootStore } from "../custom-state-store/app-root-store";
import { useStore } from "../custom-state-store/useStore";
import { getWebBaseUrl } from "../helpers/constants";
import type { IInventoryCreateFormProps } from "../interfaces/props/inventory.props.interface";
import type { CategoryStore } from "../stores/category.store";
import type { InventoryStore } from "../stores/inventory.store";

export default function InventoryCreateForm({}: // category,
IInventoryCreateFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: 0,
  });
  const { accessToken } = useAuth();

  const inventoryStore: InventoryStore = appRootStore.getStore(
    EntityList.INVENTORY
  );

  const categoryStore: CategoryStore = appRootStore.getStore(
    EntityList.CATEGORY
  );
  const category = useStore(categoryStore);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      // console.log("formData", formData);
      const newInventory: AxiosResponse<IInventoryEntity> = await axios.post(
        `${getWebBaseUrl()}/inventory`,
        { ...formData, categoryId: Number(formData.categoryId) },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      inventoryStore.set(newInventory.data);
      // inventoryStore.printStore();
      // setInventory((prev) => [...prev, newInventory.data]);
      alert("Inventory created successfully!");
      setFormData({
        name: "",
        description: "",
        categoryId: 0,
      });
    } catch (error) {
      console.error("Failed to create inventory", error);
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
