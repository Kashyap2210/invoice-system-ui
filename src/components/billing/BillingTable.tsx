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
  EntityFilterDataHelper,
  EntityList,
  getDecimalNoUptoNPlaces,
  type BillingModel,
  type IBillingResponse,
  type IEntityFilterSearchData,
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
import { mergeBillingResponseIntoHelper } from "./billing-merge.helper";
import BillingDetails from "./BillingDetails";
import CreateBillingForm from "./CreateBillingForm";

export default function BillingTable() {
  const [entityHelper, setEntityHelper] =
    useState<Nullable<EntityFilterDataHelper>>(null);
  const [selectedBillingId, setSelectedBillingId] =
    useState<Nullable<number>>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [anchorEl, setAnchorEl] = useState<Nullable<HTMLElement>>(null);
  const [selectedActionBillingId, setSelectedActionBillingId] =
    useState<Nullable<number>>(null);

  const billingService = RegistryService.instance.get(EntityList.BILLING);
  const billingStore = appRootStore.getStore(EntityList.BILLING);
  const billings = useStore(billingStore);

  const { accessToken, user } = useAuth();

  // Single generic /entity/search loads billings + their line items and all
  // support data (clients, inventory, categories, rates, users) in one request.
  const fetchBillingData = async (isCancelled?: () => boolean) => {
    if (!user?.organizationId) return;
    const organizationScope = { organizationId: [user.organizationId] };
    const supportEntities: IEntityFilterSearchData[] = [
      { name: EntityList.CLIENT, include: organizationScope },
      {
        name: EntityList.INVENTORY,
        include: organizationScope,
        relations: [{ name: EntityList.CATEGORY }],
      },
      { name: EntityList.RATE, include: organizationScope },
    ];

    try {
      const helper = await billingService.search(accessToken!, {
        include: organizationScope,
        relations: [{ name: EntityList.BILLING_LINE_ITEM }],
        entities: supportEntities,
      });
      if (isCancelled?.()) return;
      setEntityHelper(helper);
      billingStore.clear();
      billingStore.setMany(helper.getEntityFromList(EntityList.BILLING));
    } catch (err) {
      if (isCancelled?.()) return;
      console.error("Failed to load billings", err);
      toast.error(ToasterMessage.BILLING_FETCH_FAILED);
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
    billing: BillingModel,
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedActionBillingId(billing.id);
  };

  const handleActionClose = () => {
    setAnchorEl(null);
    setSelectedActionBillingId(null);
  };

  const handlePerformAction = async (action: BillingActionEnum) => {
    if (!selectedActionBillingId || !entityHelper) return;

    try {
      const response: AxiosResponse<IBillingResponse> = await api.patch(
        `${getWebBaseUrl()}/${EntityList.BILLING}/${selectedActionBillingId}`,
        { action },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      const merged = mergeBillingResponseIntoHelper(
        entityHelper,
        response.data,
      );
      billingStore.update(merged.id, merged);
      toast.success(ToasterMessage.BILLING_UPDATED);
      handleActionClose();
    } catch (err) {
      console.error("Failed to perform action", err);
      toast.error(ToasterMessage.BILLING_UPDATE_FAILED);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchBillingData(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [accessToken, user?.organizationId]);

  const selectedBilling =
    billings.find((billing) => billing.id === selectedBillingId) ?? null;

  if (selectedBilling && entityHelper) {
    return (
      <BillingDetails
        billing={selectedBilling}
        entityFilterDataHelper={entityHelper}
        onBack={() => setSelectedBillingId(null)}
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

      {entityHelper && (
        <CreateBillingForm
          open={openCreate}
          onClose={() => setOpenCreate(false)}
          entityFilterDataHelper={entityHelper}
        />
      )}

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Invoice No</TableCell>
            <TableCell>Client</TableCell>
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
            <TableRow key={billing.id} hover>
              <TableCell>
                <Button
                  variant="text"
                  onClick={() => {
                    setSelectedBillingId(billing.id);
                  }}
                >
                  {billing.invoiceNo}
                </Button>
              </TableCell>
              <TableCell>{billing.client?.name ?? "Unknown Client"}</TableCell>
              <TableCell>
                {new DateUtils().formatDateDDMMYYYY(billing.startDate)}
              </TableCell>
              <TableCell>
                {new DateUtils().formatDateDDMMYYYY(billing.endDate)}
              </TableCell>
              <TableCell>
                {getDecimalNoUptoNPlaces(billing.totalAmount)}
              </TableCell>
              <TableCell>
                {getDecimalNoUptoNPlaces(billing.netBillingAmount)}
              </TableCell>
              <TableCell>{billing.status}</TableCell>
              <TableCell>
                <IconButton
                  color="error"
                  onClick={() => handleOpenPdf(billing.invoiceUrl)}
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
