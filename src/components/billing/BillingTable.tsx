import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import axios from "axios";
import type {
  IBillingResponse,
  IBillingSearchResponse,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import BillingDetails from "./BillingDetails";
import { useAuth } from "../../context/AuthProvider";
import CreateBillingForm from "./CreateBillingForm";

export default function BillingTable() {
  const [billings, setBillings] = useState<IBillingSearchResponse>([]);
  const [selectedBilling, setSelectedBilling] =
    useState<IBillingResponse | null>(null);
  const [openCreate, setOpenCreate] = useState(false);

  const { accessToken } = useAuth();

  const fetchBillings = async () => {
    try {
      const response = await axios.post<IBillingSearchResponse>(
        "http://localhost:3000/api/billing/search",
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      setBillings(response.data);
    } catch (error) {
      console.error("Error fetching billings:", error);
    }
  };

  useEffect(() => {
    fetchBillings();
  }, []);

  if (selectedBilling) {
    return (
      <BillingDetails
        billingResponse={selectedBilling}
        onBack={() => setSelectedBilling(null)}
      />
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">Billings</h2>
      <Button
        variant="contained"
        color="primary"
        className="mb-4"
        onClick={() => setOpenCreate(true)}
      >
        Generate Billing
      </Button>

      <CreateBillingForm
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onSuccess={fetchBillings}
      />
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Invoice No</TableCell>
            <TableCell>Client ID</TableCell>
            <TableCell>Start Date</TableCell>
            <TableCell>End Date</TableCell>
            <TableCell>Total Amount</TableCell>
            <TableCell>Net Amount</TableCell>
            <TableCell>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {billings.map((billing) => (
            <TableRow key={billing.billingEntity.id} hover>
              <TableCell>
                <Button
                  variant="text"
                  onClick={() => setSelectedBilling(billing)}
                >
                  {billing.billingEntity.invoiceNo}
                </Button>
              </TableCell>
              <TableCell>{billing.billingEntity.clientId}</TableCell>
              <TableCell>{billing.billingEntity.startDate}</TableCell>
              <TableCell>{billing.billingEntity.endDate}</TableCell>
              <TableCell>{billing.billingEntity.totalAmount}</TableCell>
              <TableCell>{billing.billingEntity.netBillingAmount}</TableCell>
              <TableCell>{billing.billingEntity.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
