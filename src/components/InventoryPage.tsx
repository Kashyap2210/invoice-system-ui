import { Box, Button } from "@mui/material";
import {
  EntityList,
  type EntityType,
  type ICategoryEntity,
  type IInventoryEntity,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { RegistryService } from "../helpers/registry.service";
import InventoryCreateForm from "./InventoryCreate";
import InventoryTable from "./InventoryTable";

export default function InventoryPage() {
  const [inventory, setInventory] = useState<IInventoryEntity[]>([]);
  const [category, setCategory] = useState<ICategoryEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken } = useAuth();
  const categoryService = RegistryService.instance.get(EntityList.CATEGORY);
  const inventoryService = RegistryService.instance.get(EntityList.INVENTORY);

  const getCategory = async () => {
    const categories: EntityType<EntityList.CATEGORY>[] =
      await categoryService.search(accessToken!);
    setCategory(categories);
  };

  const getInventory = async () => {
    const inventories: EntityType<EntityList.INVENTORY>[] =
      await inventoryService.search(accessToken!);
    setInventory(inventories);
  };

  // Fetch on mount
  useEffect(() => {
    getInventory();
    getCategory();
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
        <InventoryCreateForm setInventory={setInventory} category={category} />
      )}

      <InventoryTable
        inventory={inventory}
        category={category}
        setInventory={setInventory}
        getInventory={getInventory}
        getCategory={getCategory}
      />
    </div>
  );
}
