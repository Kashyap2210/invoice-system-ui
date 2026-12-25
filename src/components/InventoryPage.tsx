import { Box, Button } from "@mui/material";
import {
  EntityFilterDataHelper,
  EntityList,
  type IEntityFilterSearchData,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";

import { appRootStore } from "../custom-state-store/app-root-store";
import { RegistryService } from "../helpers/registry.service";
import type { InventoryStore } from "../stores/inventory.store";
import InventoryCreateForm from "./InventoryCreate";
import InventoryTable from "./InventoryTable";

export default function InventoryPage() {
  const [showForm, setShowForm] = useState(false);
  const [entityHelper, setEntityHelper] =
    useState<Nullable<EntityFilterDataHelper>>(null);
  const { accessToken, user } = useAuth();

  // states
  const inventoryStore: InventoryStore = appRootStore.getStore(
    EntityList.INVENTORY,
  );

  const inventoryService = RegistryService.instance.get(EntityList.INVENTORY);

  const getInventory = async () => {
    if (!user?.organizationId) return;
    const organizationScope = { organizationId: [user.organizationId] };
    const categorySearch: IEntityFilterSearchData<EntityList.CATEGORY> = {
      name: EntityList.CATEGORY,
      include: organizationScope,
    };
    const helper = await inventoryService.search(accessToken!, {
      include: organizationScope,
      entities: [categorySearch],
    });
    const inventories = helper.getEntityFromList(EntityList.INVENTORY);
    setEntityHelper(helper);
    inventoryStore.clear();
    inventoryStore.setMany(inventories);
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

      {entityHelper && (
        <>
          {showForm && (
            <InventoryCreateForm entityFilterDataHelper={entityHelper} />
          )}

          <InventoryTable entityFilterDataHelper={entityHelper} />
        </>
      )}
    </div>
  );
}
