import { Box, Button, TextField } from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import type { IInventoryEntity } from "invoice-system-common";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { getWebBaseUrl } from "../helpers/constants";
import type { IInventoryCreateFormProps } from "../interfaces/props/inventory.props.interface";

export default function InventoryCreateForm({
  setInventory,
}: IInventoryCreateFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: 0,
  });
  const { accessToken } = useAuth();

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
      setInventory((prev) => [...prev, newInventory.data]);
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
        label="Category ID"
        name="categoryId"
        type="number"
        value={formData.categoryId}
        onChange={handleChange}
        required
      />
      <Button variant="contained" color="primary" onClick={handleSubmit}>
        Create
      </Button>
    </Box>
  );
}
