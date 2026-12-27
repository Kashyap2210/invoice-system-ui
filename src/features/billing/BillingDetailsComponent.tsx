import {
  BillingRateTenureEnum,
  EntityFilterDataHelper,
  getDecimalNoUptoNPlaces,
  type BillingModel,
} from "invoice-system-common";
import { useState } from "react";
import { Button } from "../../components/common/Button";
import { Card } from "../../components/common/Card";
import { DataTable } from "../../components/common/Table";
import BillingFormComponent from "./BillingFormComponent";

export interface BillingDetailsComponentProps {
  billing: BillingModel;
  entityFilterDataHelper: EntityFilterDataHelper;
  onBack: () => void;
}

export default function BillingDetailsComponent({
  billing,
  entityFilterDataHelper,
  onBack,
}: BillingDetailsComponentProps) {
  const [openUpdate, setOpenUpdate] = useState(false);
  const lineItems = billing.billingLineItems ?? [];
  const isHourly = billing.billingRateTenure === BillingRateTenureEnum.HOURLY;

  const details: [string, string | number | undefined][] = [
    ["Invoice No", billing.invoiceNo],
    ["Client Name", billing.client?.name ?? "Unknown Client"],
    ["Start Date", billing.startDate],
    ["End Date", billing.endDate],
    ["Billing Tenure", billing.billingRateTenure],
    ["Total Amount", billing.totalAmount],
    ["Discount", billing.discount],
    ["Net Billing Amount", billing.netBillingAmount],
    ["Status", billing.status],
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          Back to Billings
        </Button>
        <Button onClick={() => setOpenUpdate(true)}>Edit Billing</Button>
      </div>

      <Card title="Billing Summary">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <p key={label} className="text-sm text-slate-700">
              <strong className="text-slate-900">{label}:</strong> {value ?? "—"}
            </p>
          ))}
        </div>
      </Card>

      <h2 className="text-lg font-semibold text-slate-900">Billing Line Items</h2>
      <DataTable
        headers={[
          "Description",
          "Inventory",
          "Rate Amount",
          "Quantity",
          isHourly ? "Tenure (Hours)" : "Tenure (Days)",
          "Total Amount",
          "Status",
        ]}
        isEmpty={lineItems.length === 0}
        emptyMessage="No line items found."
      >
        {lineItems.map((item) => (
          <tr key={item.id} className="hover:bg-slate-50">
            <td className="px-4 py-3 text-slate-700">{item.description}</td>
            <td className="px-4 py-3 text-slate-700">
              {item.inventory?.name ?? item.inventoryId}
            </td>
            <td className="px-4 py-3 text-slate-700">{item.rateAmount}</td>
            <td className="px-4 py-3 text-slate-700">{item.quantity}</td>
            <td className="px-4 py-3 text-slate-700">
              {isHourly ? item.tenureValue : item.normalizedTenureInDays}
            </td>
            <td className="px-4 py-3 text-slate-700">
              {getDecimalNoUptoNPlaces(item.totalAmount)}
            </td>
            <td className="px-4 py-3 text-slate-700">{item.status}</td>
          </tr>
        ))}
      </DataTable>

      <BillingFormComponent
        open={openUpdate}
        editing={billing}
        entityFilterDataHelper={entityFilterDataHelper}
        onClose={() => setOpenUpdate(false)}
        onSuccess={onBack}
      />
    </div>
  );
}
