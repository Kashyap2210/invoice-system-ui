import { Remove } from "@mui/icons-material";
import { Grid, IconButton, MenuItem, TextField } from "@mui/material";
import { useStore } from "entity-storekit";
import {
  EntityList,
  type IBillingLineItemCreateDto,
  type IBillingLineItemUpdateDto,
} from "invoice-system-common";
import { useEffect } from "react";
import { useAuth } from "../../context/AuthProvider";
import { appRootStore } from "../../custom-state-store/app-root-store";
import { RegistryService } from "../../helpers/registry.service";

interface Props {
  item: IBillingLineItemCreateDto | IBillingLineItemUpdateDto; // ✅ accept both
  // inventoryList: IInventoryEntity[];
  onChange: (
    updated: Partial<IBillingLineItemCreateDto | IBillingLineItemUpdateDto>
  ) => void;
  onRemove: () => void;
}

export default function BillingLineItemRow({
  item,
  // inventoryList,
  onChange,
  onRemove,
}: Props) {
  // const [rates, setRates] = useState<IRateEntity[]>([]);
  const { accessToken } = useAuth();

  const rateService = RegistryService.instance.get(EntityList.RATE);
  const inventoryService = RegistryService.instance.get(EntityList.INVENTORY);

  const rateStore = appRootStore.getStore(EntityList.RATE);
  let rates = useStore(rateStore);
  const inventoryStore = appRootStore.getStore(EntityList.INVENTORY);
  let inventoryList = useStore(inventoryStore);

  const calculateTotal = (quantity: number, rateAmount?: number) =>
    (rateAmount ?? 0) * quantity;

  const handleInventoryChange = (inventoryId: number) => {
    // find rate record for selected inventory
    const matchedRate = Number(
      rates.find((r) => r.inventoryId === inventoryId)?.rate ?? 0
    );

    onChange({
      inventoryId,
      rateAmount: matchedRate,
      totalAmount: calculateTotal(item.quantity ?? 0, matchedRate),
    });
  };

  useEffect(() => {
    const getRates = async () => {
      const fetchedRates = await rateService.search(accessToken!, {});
      rateStore.setMany(fetchedRates);
    };

    if (rates.length === 0) {
      getRates();
    }
  }, [rates.length, rateService, rateStore, accessToken]);

  useEffect(() => {
    const getInventory = async () => {
      const fetchedInventories = await inventoryService.search(
        accessToken!,
        {}
      );
      inventoryStore.setMany(fetchedInventories);
    };

    if (rates.length === 0) {
      getInventory();
    }
  }, [inventoryList.length, inventoryService, inventoryStore, accessToken]);

  return (
    <Grid container spacing={2} alignItems="center" className="mb-2">
      <Grid size={{ xs: 3 }}>
        <TextField
          label="Description"
          fullWidth
          value={item.description}
          onChange={(e) => onChange({ description: e.target.value })}
        />
      </Grid>

      <Grid size={{ xs: 2 }}>
        <TextField
          label="Start Date"
          name="startDate"
          type="date"
          fullWidth
          margin="normal"
          value={item.startDate}
          onChange={(e) => onChange({ startDate: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />
      </Grid>

      <Grid size={{ xs: 2 }}>
        <TextField
          label="End Date"
          name="endDate"
          type="date"
          fullWidth
          margin="normal"
          value={item.endDate}
          onChange={(e) => onChange({ endDate: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />
      </Grid>

      <Grid size={{ xs: 2 }}>
        <TextField
          select
          label="Inventory"
          fullWidth
          value={item.inventoryId || ""}
          onChange={(e) => handleInventoryChange(Number(e.target.value))}
        >
          {inventoryList.map((inv) => (
            <MenuItem key={inv.id} value={inv.id}>
              {inv.name}
            </MenuItem>
          ))}
        </TextField>
      </Grid>

      <Grid size={{ xs: 2 }}>
        <TextField
          label="Rate Amount"
          type="number"
          fullWidth
          value={item.rateAmount || 0}
          onChange={(e) => {
            const rateAmount = Number(e.target.value);
            onChange({
              rateAmount,
              totalAmount: calculateTotal(item.quantity ?? 0, rateAmount),
            });
          }}
        />
      </Grid>

      <Grid size={{ xs: 2 }}>
        <TextField
          label="Quantity"
          type="number"
          fullWidth
          value={item.quantity || 0}
          onChange={(e) => {
            const quantity = Number(e.target.value);
            onChange({
              quantity,
              totalAmount: calculateTotal(quantity, item.rateAmount ?? 0),
            });
          }}
        />
      </Grid>

      <Grid size={{ xs: 2 }}>
        <TextField
          label="Tenure Value"
          type="number"
          fullWidth
          value={item.tenureValue || 1}
          onChange={(e) => onChange({ tenureValue: Number(e.target.value) })}
        />
      </Grid>

      <Grid size={{ xs: 1 }}>
        <IconButton color="error" onClick={onRemove}>
          <Remove />
        </IconButton>
      </Grid>
    </Grid>
  );
}
