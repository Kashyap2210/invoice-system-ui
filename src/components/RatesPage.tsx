import { Box, Button } from "@mui/material";
import {
  CurrencyEnum,
  EntityFilterDataHelper,
  EntityList,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";

import { appRootStore } from "../custom-state-store/app-root-store";
import { enumToOptions } from "../helpers/enum.label";
import { RegistryService } from "../helpers/registry.service";
import type { RateStore } from "../stores/rate.store";
import RateCreateForm from "./RateCreateForm";
import RateTable from "./RateTable";

export default function RatesPage() {
  // const [inventory, setInventory] = useState<IInventoryEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken } = useAuth();
  // const inventoryService = RegistryService.instance.get(EntityList.INVENTORY);
  const rateService = RegistryService.instance.get(EntityList.RATE);

  const rateStore: RateStore = appRootStore.getStore(EntityList.RATE);

  const getRates = async () => {
    const response = await rateService.search(accessToken!, {});
    const rates = new EntityFilterDataHelper(response).getEntityFromList(
      EntityList.RATE,
    );
    rateStore.clear();
    rateStore.setMany(rates);
  };

  // const getInventory = async () => {
  //   const inventories: EntityType<EntityList.INVENTORY>[] =
  //     await inventoryService.search(accessToken!);
  //   setInventory(inventories);
  // };

  // Generate dropdown options once for both forms
  const currencyOptions = enumToOptions(CurrencyEnum);

  useEffect(() => {
    getRates();
    // getInventory();
  }, []);

  return (
    <div className="my-8 mx-4">
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setShowForm((prev) => !prev)}
        >
          {showForm ? "Close Form" : "Create Rate"}
        </Button>
      </Box>

      {showForm && (
        <RateCreateForm
          // setRates={setRates}
          currencyOptions={currencyOptions}
          // inventory={inventory}
        />
      )}

      <RateTable
        // rates={rates}
        // setRates={setRates}
        currencyOptions={currencyOptions}
        getRates={getRates}
        // getInventory={getInventory}
      />
    </div>
  );
}
