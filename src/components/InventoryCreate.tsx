import { Box, Button, TextField } from "@mui/material";
import axios from "axios";
import type { IInventoryEntity } from "invoice-system-common";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";

interface InventoryCreateFormProps {
  setInventory: React.Dispatch<React.SetStateAction<IInventoryEntity[]>>;
  refreshInventory: () => Promise<void>; // new prop
}

export default function InventoryCreateForm({
  setInventory,
  refreshInventory,
}: InventoryCreateFormProps) {
  const [form, setForm] = useState({ name: "", description: "" });
  const { accessToken } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      await axios.post("http://localhost:3000/api/inventory", form, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const res = await axios.post(
        "http://localhost:3000/api/inventory/search",
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      await refreshInventory();
      setInventory(res.data);
    } catch (error) {
      console.error("Failed to create inventory", error);
    }
  };

  return (
    <Box display="flex" flexDirection="column" gap={2} mb={4}>
      <TextField
        label="Name"
        name="name"
        value={form.name}
        onChange={handleChange}
      />
      <TextField
        label="Description"
        name="description"
        value={form.description}
        onChange={handleChange}
      />
      <Button variant="contained" color="primary" onClick={handleSubmit}>
        Create
      </Button>
    </Box>
  );
}
