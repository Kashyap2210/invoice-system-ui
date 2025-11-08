import { Box, Button } from "@mui/material";
import type { AxiosResponse } from "axios";
import axios from "axios";
import {
  CurrencyEnum,
  EntityList,
  type EntityType,
  type IInventoryEntity,
  type IRateEntity,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { getWebBaseUrl } from "../helpers/constants";
import { enumToOptions } from "../helpers/enum.label";
import RateCreateForm from "./RateCreateForm";
import RateTable from "./RateTable";
import { RegistryService } from "../helpers/registry.service";

export default function RatesPage() {
  const [rates, setRates] = useState<IRateEntity[]>([]);
  const [inventory, setInventory] = useState<IInventoryEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken } = useAuth();
  const inventoryService = RegistryService.instance.get(EntityList.INVENTORY);

  const getRates = async () => {
    try {
      const response: AxiosResponse<IRateEntity[]> = await axios.post(
        `${getWebBaseUrl()}/rate/search`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      setRates(response.data);
    } catch (error) {
      console.error("Failed to fetch rates", error);
    }
  };

  const getInventory = async () => {
    try {
      const inventories: EntityType<EntityList.INVENTORY>[] =
        await inventoryService.search(accessToken!);
      // const response: AxiosResponse<IInventoryEntity[]> = await axios.post(
      //   `${getWebBaseUrl()}/inventory/search`,
      //   {},
      //   { headers: { Authorization: `Bearer ${accessToken}` } }
      // );
      setInventory(inventories);
    } catch (error) {
      console.error("Failed to fetch inventory", error);
    }
  };

  useEffect(() => {
    getRates();
    getInventory();
  }, []);

  // Generate dropdown options once for both forms
  const currencyOptions = enumToOptions(CurrencyEnum);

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
          setRates={setRates}
          currencyOptions={currencyOptions}
          inventory={inventory}
        />
      )}

      <RateTable
        rates={rates}
        setRates={setRates}
        currencyOptions={currencyOptions}
        getRates={getRates}
        getInventory={getInventory}
      />
    </div>
  );
}
