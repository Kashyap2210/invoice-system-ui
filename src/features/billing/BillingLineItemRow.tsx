import {
  BillingRateTenureEnum,
  EntityFilterDataHelper,
  EntityList,
  type IBillingLineItemCreateDto,
  type IBillingLineItemUpdateDto,
} from "invoice-system-common";
import { Button } from "../../components/common/Button";
import { Field, SelectField } from "../../components/common/Field";
import { BillingLineItemFormModel } from "./BillingLineItemFormModel";

type LineItem = IBillingLineItemCreateDto | IBillingLineItemUpdateDto;

export interface BillingLineItemRowProps {
  item: LineItem;
  billingTenure: BillingRateTenureEnum;
  entityFilterDataHelper: EntityFilterDataHelper;
  errors?: Record<string, string | undefined>;
  onChange: (updated: Partial<LineItem>) => void;
  onRemove: () => void;
}

export default function BillingLineItemRow({
  item,
  billingTenure,
  entityFilterDataHelper,
  errors = {},
  onChange,
  onRemove,
}: BillingLineItemRowProps) {
  const rates = entityFilterDataHelper.getEntityFromList(EntityList.RATE);
  const inventoryList = entityFilterDataHelper.getEntityFromList(
    EntityList.INVENTORY,
  );

  const isHourly = billingTenure === BillingRateTenureEnum.HOURLY;
  const isDaily = billingTenure === BillingRateTenureEnum.DAILY;
  const rateLabel = isHourly
    ? "Rate Amount (per hour)"
    : isDaily
      ? "Rate Amount (per day)"
      : "Rate Amount (per month)";
  const tenureLabel = isHourly ? "Tenure (Hours)" : "Tenure (Days)";

  const emitChange = (patch: Partial<LineItem>) => {
    const model = BillingLineItemFormModel.fromDto({ ...item, ...patch });
    model.recalculate(billingTenure);
    onChange({
      ...patch,
      tenureValue: model.tenureValue,
      normalizedTenureInDays: model.normalizedTenureInDays,
      totalAmount: model.totalAmount,
    });
  };

  const handleInventoryChange = (inventoryId: number) => {
    const matchedRate = Number(
      rates.find((r) => r.inventoryId === inventoryId)?.rate ?? 0,
    );
    emitChange({ inventoryId, rateAmount: matchedRate });
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <div
      className={`rounded-lg border p-4 ${
        hasErrors
          ? "border-red-300 bg-red-50/40"
          : "border-slate-200 bg-slate-50"
      }`}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field
          label="Description"
          name={`description-${item.inventoryId}-${item.startDate}`}
          value={item.description ?? ""}
          onChange={(e) => onChange({ description: e.target.value })}
        />
        <Field
          label="Start Date"
          name={`li-start-${item.inventoryId}-${item.description}`}
          type="date"
          value={item.startDate ?? ""}
          error={errors.startDate}
          onChange={(e) => emitChange({ startDate: e.target.value })}
        />
        <Field
          label="End Date"
          name={`li-end-${item.inventoryId}-${item.description}`}
          type="date"
          value={item.endDate ?? ""}
          error={errors.endDate}
          onChange={(e) => emitChange({ endDate: e.target.value })}
        />
        <SelectField
          label="Inventory"
          name={`inventory-${item.inventoryId}-${item.description}`}
          value={item.inventoryId || ""}
          error={errors.inventoryId}
          onChange={(e) => handleInventoryChange(Number(e.target.value))}
        >
          <option value="">Select inventory</option>
          {inventoryList.map((inv) => (
            <option key={inv.id} value={inv.id}>
              {inv.name}
            </option>
          ))}
        </SelectField>
        <Field
          label={rateLabel}
          name={`rate-${item.inventoryId}-${item.description}`}
          type="number"
          value={item.rateAmount ?? 0}
          error={errors.rateAmount}
          onChange={(e) => emitChange({ rateAmount: Number(e.target.value) })}
        />
        <Field
          label="Quantity"
          name={`qty-${item.inventoryId}-${item.description}`}
          type="number"
          value={item.quantity ?? 0}
          error={errors.quantity}
          onChange={(e) => emitChange({ quantity: Number(e.target.value) })}
        />
        <Field
          label={tenureLabel}
          name={`tenure-${item.inventoryId}-${item.description}`}
          type="number"
          step={isHourly ? 0.5 : 1}
          min={0}
          hint={!isHourly ? "Auto-calculated from dates" : undefined}
          disabled={!isHourly}
          error={errors.tenureValue}
          value={
            isHourly
              ? (item.tenureValue ?? 0)
              : (item.normalizedTenureInDays ?? item.tenureValue ?? 0)
          }
          onChange={(e) => emitChange({ tenureValue: Number(e.target.value) })}
        />
        <div className="flex items-end justify-end">
          <Button
            type="button"
            variant="danger"
            onClick={onRemove}
            className="text-xs"
          >
            Remove
          </Button>
        </div>
      </div>
    </div>
  );
}
