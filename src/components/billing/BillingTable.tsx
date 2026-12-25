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
import type { AxiosResponse } from "axios";
import { useStore } from "entity-storekit";
import {
  BillingActionEnum,
  DateUtils,
  EntityList,
  getDecimalNoUptoNPlaces,
  type IBillingResponse,
  type Nullable,
} from "invoice-system-common";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthProvider";
import { appRootStore } from "../../custom-state-store/app-root-store";
import api from "../../helpers/axiosInstance";
import { getWebBaseUrl } from "../../helpers/constants";
import { RegistryService } from "../../helpers/registry.service";
import { ToasterMessage } from "../../helpers/toaster-messages.enum";
import BillingDetails from "./BillingDetails";
import CreateBillingForm from "./CreateBillingForm";

export default function BillingTable() {
  // const [billings, setBillings] = useState<IBillingSearchResponse>([]);
  const [selectedBilling, setSelectedBilling] =
    useState<Nullable<IBillingResponse>>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [anchorEl, setAnchorEl] = useState<Nullable<HTMLElement>>(null);
  const [selectedActionBilling, setSelectedActionBilling] =
    useState<Nullable<IBillingResponse>>(null);

  const clientService = RegistryService.instance.get(EntityList.CLIENT);
  const billingService = RegistryService.instance.get(EntityList.BILLING);

  // Fetch clients
  const clientStore = appRootStore.getStore(EntityList.CLIENT);
  const clients = useStore(clientStore);
  const billingStore = appRootStore.getStore(EntityList.BILLING);
  const billings = useStore(billingStore);

  const { accessToken, user } = useAuth();

  // Fetch all billings
  const fetchBillings = async () => {
    if (billings?.length === 0) {
      const billings = await billingService.search(accessToken!, {});
      if (billings) {
        billingStore.setMany(billings);
      }
    }
  };

  const handleOpenPdf = (url: Nullable<string>) => {
    if (!url) {
      alert("No PDF available for this invoice.");
      return;
    }
    window.open(url, "_blank");
  };

  const handleActionClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    billing: IBillingResponse,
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
      const response: AxiosResponse<IBillingResponse> = await api.patch(
        `${getWebBaseUrl()}/${EntityList.BILLING}/${
          selectedActionBilling.billingEntity.id
        }`,
        { action },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      toast.success(ToasterMessage.BILLING_UPDATED);
      billingStore.set(response.data);
      // fetchBillings(); // Refresh table after action
      handleActionClose();
    } catch (err) {
      console.error("Failed to perform action", err);
      toast.error(ToasterMessage.BILLING_UPDATE_FAILED);
    }
  };

  useEffect(() => {
    if (billings.length === 0) fetchBillings();
  }, [billings.length, billingService, billingStore, accessToken]);

  useEffect(() => {
    const getClient = async () => {
      if (!user?.organizationId) return;
      const helper = await clientService.search(accessToken!, {
        include: { organizationId: [user.organizationId] },
      });
      const fetchedClient = helper.getEntityFromList(EntityList.CLIENT);
      clientStore.setMany(fetchedClient);
    };

    if (clients.length === 0) {
      getClient();
    }
  }, [clients.length, clientService, clientStore, accessToken, user?.organizationId]);

  if (selectedBilling) {
    return (
      <BillingDetails
        billingResponse={selectedBilling}
        onBack={() => {
          const currentBillings = billingStore.getAll();
          if (currentBillings.length === 0) {
            fetchBillings();
          }
          setSelectedBilling(null);
        }}
        clientName={
          clients.find(
            (client) => client.id === selectedBilling.billingEntity.clientId,
          )?.name || "Unknown Client"
        }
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
            <TableCell>Action</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {billings.map((billing) => (
            <TableRow key={billing.billingEntity.id} hover>
              <TableCell>
                <Button
                  variant="text"
                  onClick={() => {
                    setSelectedBilling(billing);
                  }}
                >
                  {billing.billingEntity.invoiceNo}
                </Button>
              </TableCell>
              <TableCell>{billing.billingEntity.clientId}</TableCell>
              <TableCell>
                {new DateUtils().formatDateDDMMYYYY(
                  billing.billingEntity.startDate,
                )}
              </TableCell>
              <TableCell>
                {new DateUtils().formatDateDDMMYYYY(
                  billing.billingEntity.endDate,
                )}
              </TableCell>
              <TableCell>
                {getDecimalNoUptoNPlaces(billing.billingEntity.totalAmount)}
              </TableCell>
              <TableCell>
                {getDecimalNoUptoNPlaces(
                  billing.billingEntity.netBillingAmount,
                )}
              </TableCell>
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
