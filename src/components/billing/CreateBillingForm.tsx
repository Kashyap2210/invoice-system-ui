import { Add } from "@mui/icons-material";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { type AxiosResponse } from "axios";
import { useStore } from "entity-storekit";
import {
  BillingRateTenureEnum,
  DateUtils,
  EntityList,
  type IBillingCreateDtoV2,
  type IBillingLineItemCreateDto,
  type IBillingResponse,
  type IOrganizationEntity,
  type Nullable,
} from "invoice-system-common";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthProvider";
import { appRootStore } from "../../custom-state-store/app-root-store";
import api from "../../helpers/axiosInstance";
import { getWebBaseUrl } from "../../helpers/constants";
import { normalizeAddress } from "../../helpers/profile.helpers";
import { RegistryService } from "../../helpers/registry.service";
import { ToasterMessage } from "../../helpers/toaster-messages.enum";
import BillingInvoicePreview from "./BillingInvoicePreview";
import BillingLineItemRow from "./BillingLineItemRow";
import { BillingCreateModel } from "./models/billing.model";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function CreateBillingForm({ open, onClose }: Props) {
  const { user, accessToken, organization } = useAuth();
  const clientService = RegistryService.instance.get(EntityList.CLIENT);

  const clientStore = appRootStore.getStore(EntityList.CLIENT);
  const clients = useStore(clientStore);
  const billingStore = appRootStore.getStore(EntityList.BILLING);
  const [organizationDetails, setOrganizationDetails] = useState<
    Nullable<IOrganizationEntity>
  >(organization ?? null);

  const getInitialBillingState = (): IBillingCreateDtoV2 => ({
    startDate: "",
    endDate: "",
    clientId: 0,
    billingRateTenure: BillingRateTenureEnum.MONTHLY,
    invoiceNo: "",
    invoiceUrl: "",
    totalAmount: 0,
    discount: 0,
    lineItems: [],
    organizationId: 0,
    referenceClientId: 0,
  });

  const [billing, setBilling] = useState<IBillingCreateDtoV2>(
    getInitialBillingState(),
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setBilling((prev) => ({
      ...prev,
      [name]: name === "discount" ? Number(value) : value,
    }));
  };

  const handleLineItemChange = (
    index: number,
    updated: Partial<IBillingLineItemCreateDto>,
  ) => {
    const updatedItems = [...billing.lineItems];
    updatedItems[index] = { ...updatedItems[index], ...updated };
    setBilling((prev) => ({ ...prev, lineItems: updatedItems }));

    // update total amount
    const total = updatedItems.reduce(
      (sum, item) => sum + Number(item.totalAmount || 0),
      0,
    );
    setBilling((prev) => ({
      ...prev,
      totalAmount: total,
    }));
  };

  const addLineItem = () => {
    setBilling((prev) => ({
      ...prev,
      lineItems: [
        ...prev.lineItems,
        {
          clientId: prev.clientId,
          inventoryId: 0,
          rateAmount: 0,
          quantity: 1,
          description: "",
          totalAmount: 0,
          startDate: prev.startDate,
          endDate: prev.endDate,
          billId: 0,
          tenureValue: 1,
          normalizedTenureInDays: 1,
        },
      ],
    }));
  };

  const handleClientChange = (clientId: number) => {
    setBilling((prev) => ({ ...prev, clientId }));
  };

  const removeLineItem = (index: number) => {
    const updatedItems = [...billing.lineItems];
    updatedItems.splice(index, 1);
    setBilling((prev) => ({ ...prev, lineItems: updatedItems }));
  };

  const handleSubmit = async () => {
    try {
      billing.startDate = new DateUtils().formatDateYYYYMMDD(billing.startDate);
      billing.endDate = new DateUtils().formatDateYYYYMMDD(billing.endDate);

      billing.startDate = new DateUtils().formatDateYYYYMMDD(billing.startDate);
      billing.endDate = new DateUtils().formatDateYYYYMMDD(billing.endDate);

      console.log(billing.lineItems);

      const billingCreateDtoModelV2 = new BillingCreateModel(billing);
      console.log("billingCreateDtoV2", billingCreateDtoModelV2);
      billingCreateDtoModelV2.calculateBillingTotalAmount();
      console.log(
        "billingCreateDtoModelV2",
        billingCreateDtoModelV2.toCreateDto(),
      );

      const response: AxiosResponse<IBillingResponse> = await api.post(
        `${getWebBaseUrl()}/billing`,
        {
          ...billingCreateDtoModelV2.toCreateDto(),
          organizationId: user?.organizationId,
          referenceClientId: 1,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      toast.success(ToasterMessage.BILLING_CREATED);
      billingStore.set(response.data);
      onClose();
    } catch (err) {
      console.error("Failed to create billing", err);
      toast.error(ToasterMessage.BILLING_CREATION_FAILED);
    }
  };

  useEffect(() => {
    if (!open) return;
    // Reset state
    setBilling(getInitialBillingState());
  }, [open]);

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
  }, [
    clients.length,
    clientService,
    clientStore,
    accessToken,
    user?.organizationId,
  ]);

  useEffect(() => {
    if (!open || !accessToken || !user?.organizationId) return;
    const organizationService = RegistryService.instance.get(
      EntityList.ORGANIZATION,
    );
    organizationService
      .search(accessToken, { id: [user.organizationId] })
      .then((res) => {
        if (res?.[0]) setOrganizationDetails(res[0]);
      })
      .catch((err) => {
        console.error("Failed to load organization for preview", err);
      });
  }, [open, accessToken, user?.organizationId]);

  const selectedClient = clients.find((c) => c.id === billing.clientId);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xl">
      <DialogTitle>Generate Billing</DialogTitle>
      <DialogContent>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "minmax(0, 1.1fr) minmax(0, 0.9fr)",
            },
            gap: 3,
            alignItems: "start",
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <TextField
              select
              label="Select Client"
              fullWidth
              margin="normal"
              value={billing.clientId}
              onChange={(e) => handleClientChange(Number(e.target.value))}
            >
              {clients.map((client) => (
                <MenuItem key={client.id} value={client.id}>
                  {client.name}
                </MenuItem>
              ))}
            </TextField>

            <div className="flex gap-4">
              <TextField
                label="Start Date"
                name="startDate"
                type="date"
                fullWidth
                margin="normal"
                value={billing.startDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="End Date"
                name="endDate"
                type="date"
                fullWidth
                margin="normal"
                value={billing.endDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </div>

            <TextField
              select
              label="Billing Rate Tenure"
              name="billingRateTenure"
              fullWidth
              margin="normal"
              value={billing.billingRateTenure}
              onChange={handleChange}
            >
              {Object.values(BillingRateTenureEnum).map((rate) => (
                <MenuItem key={rate} value={rate}>
                  {rate}
                </MenuItem>
              ))}
            </TextField>

            {billing.billingRateTenure === BillingRateTenureEnum.HOURLY && (
              <Typography
                variant="body2"
                color="textSecondary"
                className="mt-1"
              >
                Enter hours in Tenure. Use 0.5 for 30 minutes.
              </Typography>
            )}

            <TextField
              label="Discount (%)"
              name="discount"
              type="number"
              fullWidth
              margin="normal"
              value={billing.discount || 0}
              onChange={handleChange}
              inputProps={{ min: 0, step: 0.01 }}
            />

            <Typography variant="h6" className="mt-4">
              Line Items
            </Typography>
            {billing.lineItems.map((item, index) => (
              <BillingLineItemRow
                key={index}
                item={item}
                billingTenure={billing.billingRateTenure}
                onChange={(updated) => handleLineItemChange(index, updated)}
                onRemove={() => removeLineItem(index)}
              />
            ))}

            <Button
              startIcon={<Add />}
              onClick={addLineItem}
              variant="outlined"
              className="mt-2"
            >
              Add Line Item
            </Button>
          </Box>

          <Box
            sx={{
              minWidth: 0,
              position: { lg: "sticky" },
              top: { lg: 8 },
              maxHeight: { lg: "calc(100vh - 180px)" },
              overflowY: { lg: "auto" },
            }}
          >
            <BillingInvoicePreview
              data={{
                organizationName:
                  organizationDetails?.name || "Your Organization",
                address: normalizeAddress(organizationDetails?.address),
                city: organizationDetails?.city,
                zipcode: organizationDetails?.zipcode,
                state: organizationDetails?.state,
                country: organizationDetails?.country,
                primaryContactNo: organizationDetails?.primaryContactNo,
                secondaryContactNo: organizationDetails?.secondaryContactNo,
                email: organizationDetails?.email,
                accountNo: organizationDetails?.accountNumber,
                ifscCode: organizationDetails?.ifscCode,
                gstNo: organizationDetails?.gstNumber,
                billNo: "DRAFT",
                date: new Date().toLocaleDateString("en-GB"),
                clientName: selectedClient?.name || "",
                startDate: billing.startDate,
                endDate: billing.endDate,
                billingRateTenure: billing.billingRateTenure,
                discount: Number(billing.discount || 0),
                lineItems: billing.lineItems,
              }}
            />
          </Box>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" color="primary" onClick={handleSubmit}>
          Generate
        </Button>
      </DialogActions>
    </Dialog>
  );
}
