import axios, { type AxiosResponse } from "axios";
import type { IInventoryEntity } from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";
import InventoryCreateForm from "./InventoryCreate";
import InventoryTable from "./InventoryTable";
import { Box, Button } from "@mui/material";

export default function InventoryPage() {
  const [inventory, setInventory] = useState<IInventoryEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken } = useAuth();

  const getInventory = async () => {
    try {
      const response: AxiosResponse<IInventoryEntity[]> = await axios.post(
        "http://localhost:3000/api/inventory/search",
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setInventory(response.data);
    } catch (error) {
      console.error("Failed to fetch inventory", error);
    }
  };

  // Fetch on mount
  useEffect(() => {
    getInventory();
  }, []);

  return (
    <div className="p-4">
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setShowForm((prev) => !prev)}
        >
          {showForm ? "Close Form" : "Create Inventory"}
        </Button>
      </Box>

      {showForm && (
        <InventoryCreateForm
          setInventory={setInventory}
          refreshInventory={getInventory} // pass down so form can refresh
        />
      )}

      <InventoryTable inventory={inventory} getInventory={getInventory} />
    </div>
  );
}
