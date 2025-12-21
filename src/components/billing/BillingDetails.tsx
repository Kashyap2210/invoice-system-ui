import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import {
  getDecimalNoUptoNPlaces,
  type IBillingResponse
} from "invoice-system-common";
import { useState } from "react";
import UpdateBillingForm from "./UpdateBillingForm";

interface Props {
  billingResponse: IBillingResponse;
  onBack: () => void;
  clientName: string;
}

export default function BillingDetails({
  billingResponse,
  onBack,
  clientName,
}: Props) {
  const { billingEntity, billingLineItems } = billingResponse;
  const [openUpdate, setOpenUpdate] = useState(false);

  return (
    <div className="p-4">
      <Button onClick={onBack} variant="contained" className="mb-4">
        Back to Billings
      </Button>

      <h2 className="text-xl font-semibold mb-2">Billing Summary</h2>
      <div className="border p-4 rounded-lg mb-6 bg-gray-50">
        <p>
          <strong>Invoice No:</strong> {billingEntity.invoiceNo}
        </p>
        <p>
          <strong>Client Name:</strong> {clientName}
        </p>
        <p>
          <strong>Start Date:</strong> {billingEntity.startDate}
        </p>
        <p>
          <strong>End Date:</strong> {billingEntity.endDate}
        </p>
        <p>
          <strong>Total Amount:</strong> {billingEntity.totalAmount}
        </p>
        <p>
          <strong>Discount:</strong> {billingEntity.discount}
        </p>
        <p>
          <strong>Net Billing Amount:</strong> {billingEntity.netBillingAmount}
        </p>
        <p>
          <strong>Status:</strong> {billingEntity.status}
        </p>
      </div>

      <h2 className="text-xl font-semibold mb-2">Billing Line Items</h2>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Description</TableCell>
            <TableCell>Inventory ID</TableCell>
            <TableCell>Rate Amount</TableCell>
            <TableCell>Quantity</TableCell>
            <TableCell>Tenure Value</TableCell>
            <TableCell>Total Amount</TableCell>
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {billingLineItems.map((item) => (
            <TableRow key={item.id} hover>
              <TableCell>{item.description}</TableCell>
              <TableCell>{item.inventoryId}</TableCell>
              <TableCell>{item.rateAmount}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{item.normalizedTenureInDays}</TableCell>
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
        billingData={billingResponse}
        onSuccess={() => {
          setOpenUpdate(false);
          onBack();
        }}
      />
    </div>
  );
}
