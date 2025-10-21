import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import {
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import type {
  IBillingResponse,
  IBillingSearchResponse,
  IClientEntity,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthProvider";
import BillingDetails from "./BillingDetails";
import CreateBillingForm from "./CreateBillingForm";

export default function BillingTable() {
  const [billings, setBillings] = useState<IBillingSearchResponse>([]);
  const [clients, setClients] = useState<IClientEntity[]>([]);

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

  const getClients = async () => {
    try {
      const response: AxiosResponse<IClientEntity[]> = await axios.post(
        "http://localhost:3000/api/client/search",
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      setClients(response.data);
    } catch (error) {
      console.error("Failed to fetch clients", error);
    }
  };

  useEffect(() => {
    fetchBillings();
    getClients();
  }, []);

  if (selectedBilling) {
    return (
      <BillingDetails
        billingResponse={selectedBilling}
        onBack={() => setSelectedBilling(null)}
        clientName={
          clients.find(
            (client) => client.id === selectedBilling.billingEntity.clientId
          )?.name || "Unknown Client"
        }
      />
    );
  }

  const handleOpenPdf = (url: string | null) => {
    if (!url) {
      alert("No PDF available for this invoice.");
      return;
    }
    window.open(url, "_blank");
  };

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
            <TableCell>Invoice PDF</TableCell>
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
              <TableCell>
                <IconButton
                  color="error"
                  onClick={() =>
                    handleOpenPdf(billing.billingEntity.invoiceUrl)
                  }
                >
                  <PictureAsPdfIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
