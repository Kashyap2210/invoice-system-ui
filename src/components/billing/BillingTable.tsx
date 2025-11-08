import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import {
  Button,
  IconButton,
  Menu,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import axios from "axios";
import type {
  EntityType,
  IBillingResponse,
  IBillingSearchResponse,
  IClientEntity,
} from "invoice-system-common";
import { BillingActionEnum, EntityList } from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthProvider";
import { getWebBaseUrl } from "../../helpers/constants";
import { RegistryService } from "../../helpers/registry.service";
import BillingDetails from "./BillingDetails";
import CreateBillingForm from "./CreateBillingForm";

export default function BillingTable() {
  const [billings, setBillings] = useState<IBillingSearchResponse>([]);
  const [clients, setClients] = useState<IClientEntity[]>([]);
  const [selectedBilling, setSelectedBilling] =
    useState<IBillingResponse | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedActionBilling, setSelectedActionBilling] =
    useState<IBillingResponse | null>(null);
  const clientService = RegistryService.instance.get(EntityList.CLIENT);

  const { accessToken } = useAuth();

  // Fetch all billings
  const fetchBillings = async () => {
    try {
      const response = await axios.post<IBillingSearchResponse>(
        `${getWebBaseUrl()}/billing/search`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setBillings(response.data);
    } catch (error) {
      console.error("Error fetching billings:", error);
    }
  };

  // Fetch clients

  const getClients = async () => {
    try {
      const clients: EntityType<EntityList.CLIENT>[] =
        await clientService.search(accessToken!);
      setClients(clients);
    } catch (error) {
      console.error("Failed to fetch clients", error);
    }
  };

  const handleOpenPdf = (url: string | null) => {
    if (!url) {
      alert("No PDF available for this invoice.");
      return;
    }
    window.open(url, "_blank");
  };

  const handleActionClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    billing: IBillingResponse
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedActionBilling(billing);
  };

  const handleActionClose = () => {
    setAnchorEl(null);
    setSelectedActionBilling(null);
  };

  const handlePerformAction = async (action: BillingActionEnum) => {
    if (!selectedActionBilling) return;

    try {
      await axios.patch(
        `${getWebBaseUrl()}/billing/${selectedActionBilling.billingEntity.id}`,
        { action },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      fetchBillings(); // Refresh table after action
      handleActionClose();
    } catch (err) {
      console.error("Failed to perform action", err);
    }
  };

  if (selectedBilling) {
    return (
      <BillingDetails
        billingResponse={selectedBilling}
        onBack={() => {
          fetchBillings();
          setSelectedBilling(null);
        }}
        clientName={
          clients.find(
            (client) => client.id === selectedBilling.billingEntity.clientId
          )?.name || "Unknown Client"
        }
      />
    );
  }

  useEffect(() => {
    fetchBillings();
    getClients();
  }, []);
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
            <TableCell>Action</TableCell> {/* New Action Column */}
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
              <TableCell>
                <Button
                  variant="outlined"
                  onClick={(e) => handleActionClick(e, billing)}
                >
                  Action
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleActionClose}
      >
        {Object.values(BillingActionEnum).map((action) => (
          <MenuItem key={action} onClick={() => handlePerformAction(action)}>
            {action}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}
