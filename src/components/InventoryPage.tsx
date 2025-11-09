import { Box, Button } from "@mui/material";
import {
  EntityList,
  type EntityType,
  type ICategoryEntity,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { appRootStore } from "../custom-state-store/app-root-store";
import { RegistryService } from "../helpers/registry.service";
import type { InventoryStore } from "../states/inventory.store";
import InventoryCreateForm from "./InventoryCreate";
import InventoryTable from "./InventoryTable";

export default function InventoryPage() {
  // const [inventory, setInventory] = useState<IInventoryEntity[]>([]);
  const [category, setCategory] = useState<ICategoryEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken } = useAuth();

  // states
  const inventoryStore: InventoryStore = appRootStore.getStore(
    EntityList.INVENTORY
  );

  // services
  const categoryService = RegistryService.instance.get(EntityList.CATEGORY);
  const inventoryService = RegistryService.instance.get(EntityList.INVENTORY);

  const getCategory = async () => {
    const categories: EntityType<EntityList.CATEGORY>[] =
      await categoryService.search(accessToken!);
    setCategory(categories);
  };

  // this route returns all the
  const getInventory = async () => {
    const inventories: EntityType<EntityList.INVENTORY>[] =
      await inventoryService.search(accessToken!);
    inventoryStore.clear();
    inventoryStore.setMany(inventories);
    inventoryStore.printStore();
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

      {showForm && <InventoryCreateForm category={category} />}

      <InventoryTable
        category={category}
        getInventory={getInventory}
        getCategory={getCategory}
      />
    </div>
  );
}
