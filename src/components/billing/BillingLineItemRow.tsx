import { Remove } from "@mui/icons-material";
import { Grid, IconButton, MenuItem, TextField } from "@mui/material";
import { useStore } from "entity-storekit";
import {
  BillingRateTenureEnum,
  DateUtils,
  EntityList,
  getDecimalNoUptoNPlaces,
  type IBillingLineItemCreateDto,
  type IBillingLineItemUpdateDto,
} from "invoice-system-common";
import { useEffect } from "react";
import { useAuth } from "../../context/AuthProvider";
import { appRootStore } from "../../custom-state-store/app-root-store";
import { RegistryService } from "../../helpers/registry.service";

type BillingLineItem = IBillingLineItemCreateDto | IBillingLineItemUpdateDto;

interface Props {
  item: BillingLineItem;
  billingTenure: BillingRateTenureEnum;
  onChange: (updated: Partial<BillingLineItem>) => void;
  onRemove: () => void;
}

function getDaysBetween(start?: string, end?: string): number {
  if (!start || !end) return 0;

  const dateUtils = new DateUtils();
  const formattedStart = dateUtils.formatDateYYYYMMDD(start);
  const formattedEnd = dateUtils.formatDateYYYYMMDD(end);

  if (!/^\d{8}$/.test(formattedStart) || !/^\d{8}$/.test(formattedEnd)) {
    return 0;
  }

  return dateUtils.getDaysBetween(formattedStart, formattedEnd);
}

function calculateLineItemValues(
  item: BillingLineItem,
  billingTenure: BillingRateTenureEnum,
): Partial<BillingLineItem> {
  const dateUtils = new DateUtils();
  const rateAmount = Number(item.rateAmount ?? 0);
  const quantity = Number(item.quantity ?? 0);
  const daysUsed = getDaysBetween(item.startDate, item.endDate);

  if (billingTenure === BillingRateTenureEnum.HOURLY) {
    const hours = Number(item.tenureValue ?? 0);
    return {
      tenureValue: hours,
      normalizedTenureInDays: hours,
      totalAmount: getDecimalNoUptoNPlaces(rateAmount * hours * quantity),
    };
  }

  if (billingTenure === BillingRateTenureEnum.DAILY) {
    return {
      tenureValue: daysUsed,
      normalizedTenureInDays: daysUsed,
      totalAmount: getDecimalNoUptoNPlaces(rateAmount * daysUsed * quantity),
    };
  }

  const formattedEnd = item.endDate
    ? dateUtils.formatDateYYYYMMDD(item.endDate)
    : "";
  const daysInMonth = /^\d{8}$/.test(formattedEnd)
    ? dateUtils.getDaysInMonthFromYYYYMMDD(formattedEnd)
    : 0;
  const ratePerDay = daysInMonth
    ? getDecimalNoUptoNPlaces(rateAmount / daysInMonth)
    : 0;

  return {
    normalizedTenureInDays: daysUsed,
    totalAmount: getDecimalNoUptoNPlaces(ratePerDay * daysUsed * quantity),
  };
}

export default function BillingLineItemRow({
  item,
  billingTenure,
  onChange,
  onRemove,
}: Props) {
  const { accessToken, user } = useAuth();

  const rateService = RegistryService.instance.get(EntityList.RATE);
  const inventoryService = RegistryService.instance.get(EntityList.INVENTORY);

  const rateStore = appRootStore.getStore(EntityList.RATE);
  const rates = useStore(rateStore);
  const inventoryStore = appRootStore.getStore(EntityList.INVENTORY);
  const inventoryList = useStore(inventoryStore);

  const isHourly = billingTenure === BillingRateTenureEnum.HOURLY;
  const isDaily = billingTenure === BillingRateTenureEnum.DAILY;
  const rateLabel = isHourly
    ? "Rate Amount (per hour)"
    : isDaily
      ? "Rate Amount (per day)"
      : "Rate Amount (per month)";
  const tenureLabel = isHourly ? "Tenure (Hours)" : "Tenure (Days)";

  const emitChange = (patch: Partial<BillingLineItem>) => {
    const nextItem = { ...item, ...patch } as BillingLineItem;
    onChange({ ...patch, ...calculateLineItemValues(nextItem, billingTenure) });
  };

  const handleInventoryChange = (inventoryId: number) => {
    const matchedRate = Number(
      rates.find((r) => r.inventoryId === inventoryId)?.rate ?? 0,
    );

    emitChange({ inventoryId, rateAmount: matchedRate });
  };

  useEffect(() => {
    const getRates = async () => {
      if (!user?.organizationId) return;
      const helper = await rateService.search(accessToken!, {
        include: { organizationId: [user.organizationId] },
      });
      const fetchedRates = helper.getEntityFromList(EntityList.RATE);
      rateStore.setMany(fetchedRates);
    };

    if (rates.length === 0) {
      getRates();
    }
  }, [rates.length, rateService, rateStore, accessToken, user?.organizationId]);

  useEffect(() => {
    const getInventory = async () => {
      if (!user?.organizationId) return;
      const helper = await inventoryService.search(accessToken!, {
        include: { organizationId: [user.organizationId] },
      });
      const fetchedInventories = helper.getEntityFromList(EntityList.INVENTORY);
      inventoryStore.setMany(fetchedInventories);
    };

    if (inventoryList.length === 0) {
      getInventory();
    }
  }, [
    inventoryList.length,
    inventoryService,
    inventoryStore,
    accessToken,
    user?.organizationId,
  ]);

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
          onChange={(e) => emitChange({ startDate: e.target.value })}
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
          onChange={(e) => emitChange({ endDate: e.target.value })}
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
          label={rateLabel}
          type="number"
          fullWidth
          value={item.rateAmount || 0}
          onChange={(e) => emitChange({ rateAmount: Number(e.target.value) })}
        />
      </Grid>

      <Grid size={{ xs: 2 }}>
        <TextField
          label="Quantity"
          type="number"
          fullWidth
          value={item.quantity || 0}
          onChange={(e) => emitChange({ quantity: Number(e.target.value) })}
        />
      </Grid>

      <Grid size={{ xs: 2 }}>
        <TextField
          label={tenureLabel}
          type="number"
          fullWidth
          value={
            isHourly
              ? (item.tenureValue ?? 0)
              : (item.normalizedTenureInDays ?? item.tenureValue ?? 0)
          }
          inputProps={{ step: isHourly ? 0.5 : 1, min: 0 }}
          onChange={(e) => emitChange({ tenureValue: Number(e.target.value) })}
          disabled={!isHourly}
          helperText={!isHourly ? "Auto-calculated from dates" : undefined}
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
