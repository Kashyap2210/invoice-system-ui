import { Remove } from "@mui/icons-material";
import { Grid, IconButton, MenuItem, TextField } from "@mui/material";
import type { AxiosResponse } from "axios";
import axios from "axios";
import type {
  IBillingLineItemCreateDto,
  IBillingLineItemUpdateDto,
  IInventoryEntity,
  IRateEntity,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthProvider";
import { getWebBaseUrl } from "../../helpers/constants";

interface Props {
  item: IBillingLineItemCreateDto | IBillingLineItemUpdateDto; // ✅ accept both
  inventoryList: IInventoryEntity[];
  onChange: (
    updated: Partial<IBillingLineItemCreateDto | IBillingLineItemUpdateDto>
  ) => void;
  onRemove: () => void;
}
export default function BillingLineItemRow({
  item,
  inventoryList,
  onChange,
  onRemove,
}: Props) {
  const [rates, setRates] = useState<IRateEntity[]>([]);
  const { accessToken } = useAuth();

  const getRates = async () => {
    try {
      const response: AxiosResponse<IRateEntity[]> = await axios.post(
        `${getWebBaseUrl()}/rate/search`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setRates(response.data);
    } catch (error) {
      console.error("Failed to fetch rates", error);
    }
  };

  useEffect(() => {
    getRates();
  }, []);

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
