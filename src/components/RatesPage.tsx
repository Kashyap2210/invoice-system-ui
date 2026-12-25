import { Box, Button } from "@mui/material";
import {
  CurrencyEnum,
  EntityFilterDataHelper,
  EntityList,
  type IEntityFilterSearchData,
  type Nullable,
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
  const [showForm, setShowForm] = useState(false);
  const [entityHelper, setEntityHelper] =
    useState<Nullable<EntityFilterDataHelper>>(null);
  const { accessToken, user } = useAuth();
  const rateService = RegistryService.instance.get(EntityList.RATE);

  const rateStore: RateStore = appRootStore.getStore(EntityList.RATE);

  const getRates = async () => {
    if (!user?.organizationId) return;
    const organizationScope = { organizationId: [user.organizationId] };
    const inventorySearch: IEntityFilterSearchData<EntityList.INVENTORY> = {
      name: EntityList.INVENTORY,
      include: organizationScope,
    };
    const helper = await rateService.search(accessToken!, {
      include: organizationScope,
      entities: [inventorySearch],
    });
    setEntityHelper(helper);
    rateStore.clear();
    rateStore.setMany(helper.getEntityFromList(EntityList.RATE));
  };

  // Generate dropdown options once for both forms
  const currencyOptions = enumToOptions(CurrencyEnum);

  useEffect(() => {
    getRates();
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

      {entityHelper && (
        <>
          {showForm && (
            <RateCreateForm
              entityFilterDataHelper={entityHelper}
              currencyOptions={currencyOptions}
            />
          )}

          <RateTable
            entityFilterDataHelper={entityHelper}
            currencyOptions={currencyOptions}
          />
        </>
      )}
    </div>
  );
}
