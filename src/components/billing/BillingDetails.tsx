import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import {
  BillingRateTenureEnum,
  EntityFilterDataHelper,
  getDecimalNoUptoNPlaces,
  type BillingModel,
} from "invoice-system-common";
import { useState } from "react";
import UpdateBillingForm from "./UpdateBillingForm";

interface Props {
  billing: BillingModel;
  entityFilterDataHelper: EntityFilterDataHelper;
  onBack: () => void;
}

export default function BillingDetails({
  billing,
  entityFilterDataHelper,
  onBack,
}: Props) {
  const billingLineItems = billing.billingLineItems ?? [];
  const [openUpdate, setOpenUpdate] = useState(false);
  const isHourly = billing.billingRateTenure === BillingRateTenureEnum.HOURLY;

  return (
    <div className="p-4">
      <Button onClick={onBack} variant="contained" className="mb-4">
        Back to Billings
      </Button>

      <h2 className="text-xl font-semibold mb-2">Billing Summary</h2>
      <div className="border p-4 rounded-lg mb-6 bg-gray-50">
        <p>
          <strong>Invoice No:</strong> {billing.invoiceNo}
        </p>
        <p>
          <strong>Client Name:</strong>{" "}
          {billing.client?.name ?? "Unknown Client"}
        </p>
        <p>
          <strong>Start Date:</strong> {billing.startDate}
        </p>
        <p>
          <strong>End Date:</strong> {billing.endDate}
        </p>
        <p>
          <strong>Billing Tenure:</strong> {billing.billingRateTenure}
        </p>
        <p>
          <strong>Total Amount:</strong> {billing.totalAmount}
        </p>
        <p>
          <strong>Discount:</strong> {billing.discount}
        </p>
        <p>
          <strong>Net Billing Amount:</strong> {billing.netBillingAmount}
        </p>
        <p>
          <strong>Status:</strong> {billing.status}
        </p>
      </div>

      <h2 className="text-xl font-semibold mb-2">Billing Line Items</h2>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Description</TableCell>
            <TableCell>Inventory</TableCell>
            <TableCell>Rate Amount</TableCell>
            <TableCell>Quantity</TableCell>
            <TableCell>
              {isHourly ? "Tenure (Hours)" : "Tenure (Days)"}
            </TableCell>
            <TableCell>Total Amount</TableCell>
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {billingLineItems.map((item) => (
            <TableRow key={item.id} hover>
              <TableCell>{item.description}</TableCell>
              <TableCell>{item.inventory?.name ?? item.inventoryId}</TableCell>
              <TableCell>{item.rateAmount}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>
                {isHourly ? item.tenureValue : item.normalizedTenureInDays}
              </TableCell>
              <TableCell>{getDecimalNoUptoNPlaces(item.totalAmount)}</TableCell>
              <TableCell>{item.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Button variant="outlined" onClick={() => setOpenUpdate(true)}>
        Edit Billing
      </Button>

      <UpdateBillingForm
        open={openUpdate}
        onClose={() => setOpenUpdate(false)}
        billingData={billing}
        entityFilterDataHelper={entityFilterDataHelper}
        onSuccess={() => {
          setOpenUpdate(false);
          onBack();
        }}
      />
    </div>
  );
}
