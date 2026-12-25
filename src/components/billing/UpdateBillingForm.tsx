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
import { useStore } from "entity-storekit";
import {
  BillingActionEnum,
  BillingLineItemsActionEnum,
  BillingRateTenureEnum,
  DateUtils,
  EntityList,
  type IBillingLineItemCreateDto,
  type IBillingLineItemUpdateDto,
  type IBillingResponse,
  type IBillingUpdateDto,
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
import { BillingLineItemCreateModel } from "./models/billing-line-item-model";

interface Props {
  open: boolean;
  onClose: () => void;
  billingData: IBillingResponse;
  onSuccess: () => void;
}

function recalculateLineItem(
  item: IBillingLineItemUpdateDto,
  billingTenure: BillingRateTenureEnum,
): IBillingLineItemUpdateDto {
  const itemModel = new BillingLineItemCreateModel(
    item as IBillingLineItemCreateDto,
  );

  itemModel.calculateTenureValue(billingTenure);
  itemModel.calculateTotalAmount(billingTenure);

  return {
    ...item,
    tenureValue: itemModel.tenureValue,
    normalizedTenureInDays: itemModel.normalizedTenureInDays,
    totalAmount: itemModel.totalAmount,
  };
}

export default function UpdateBillingForm({
  open,
  onClose,
  billingData,
  onSuccess,
}: Props) {
  const { accessToken, user, organization } = useAuth();
  const clientService = RegistryService.instance.get(EntityList.CLIENT);

  const [billing, setBilling] = useState<IBillingUpdateDto>({
    startDate: billingData.billingEntity.startDate,
    endDate: billingData.billingEntity.endDate,
    clientId: billingData.billingEntity.clientId,
    invoiceNo: billingData.billingEntity.invoiceNo,
    totalAmount: Number(billingData.billingEntity.totalAmount),
    discount: Number(billingData.billingEntity.discount),
    action: BillingActionEnum.EDIT,
    billingRateTenure: billingData.billingEntity.billingRateTenure,
    lineItems: billingData.billingLineItems.map((item) => ({
      id: item.id,
      description: item.description,
      inventoryId: item.inventoryId,
      quantity: item.quantity,
      rateAmount: Number(item.rateAmount),
      totalAmount: Number(item.totalAmount),
      tenureValue: item.tenureValue,
      normalizedTenureInDays: item.normalizedTenureInDays,
      rateId: item.rateId ?? null,
      startDate: item.startDate,
      endDate: item.endDate,
      action: BillingLineItemsActionEnum.UNCHANGE,
    })),
    accountNumber: billingData.billingEntity.accountNumber ?? "",
    ifscCode: billingData.billingEntity.ifscCode ?? "",
    gstNumber: billingData.billingEntity.gstNumber ?? "",
  });

  const billingStore = appRootStore.getStore(EntityList.BILLING);
  const clientStore = appRootStore.getStore(EntityList.CLIENT);
  const clients = useStore(clientStore);
  const [organizationDetails, setOrganizationDetails] = useState<
    Nullable<IOrganizationEntity>
  >(organization ?? null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setBilling((prev) => ({
      ...prev,
      [name]:
        name === "discount" || name === "totalAmount" ? Number(value) : value,
    }));
  };

  const handleLineItemChange = (
    index: number,
    updated: Partial<IBillingLineItemUpdateDto>,
  ) => {
    const updatedItems = [...(billing.lineItems || [])];
    const existing = updatedItems[index];
    const nextAction =
      existing.action === BillingLineItemsActionEnum.CREATE
        ? BillingLineItemsActionEnum.CREATE
        : BillingLineItemsActionEnum.UPDATE;
    updatedItems[index] = recalculateLineItem(
      { ...existing, ...updated, action: nextAction },
      billing.billingRateTenure ?? billingData.billingEntity.billingRateTenure,
    );
    const activeItems = updatedItems.filter(
      (i) => i.action !== BillingLineItemsActionEnum.DELETE,
    );
    setBilling((prev) => ({
      ...prev,
      lineItems: updatedItems,
      totalAmount: activeItems.reduce(
        (sum, i) => sum + Number(i.totalAmount || 0),
        0,
      ),
    }));
  };

  const addLineItem = () => {
    setBilling((prev) => ({
      ...prev,
      lineItems: [
        ...(prev.lineItems?.map((item) =>
          recalculateLineItem(
            item,
            prev.billingRateTenure ??
              billingData.billingEntity.billingRateTenure,
          ),
        ) || []),
        {
          inventoryId: 0,
          description: "",
          rateAmount: 0,
          quantity: 1,
          totalAmount: 0,
          tenureValue: 1,
          normalizedTenureInDays: 1,
          action: BillingLineItemsActionEnum.CREATE,
          billId: billingData.billingEntity.id,
          startDate: billingData.billingEntity.startDate,
          endDate: billingData.billingEntity.endDate,
        },
      ],
    }));
  };

  const removeLineItem = (index: number) => {
    const updatedItems = [...(billing.lineItems || [])];
    const target = updatedItems[index];
    if (!target) return;

    if (target.action === BillingLineItemsActionEnum.CREATE || !target.id) {
      updatedItems.splice(index, 1);
    } else {
      updatedItems[index] = {
        ...target,
        action: BillingLineItemsActionEnum.DELETE,
      };
    }

    const activeItems = updatedItems.filter(
      (i) => i.action !== BillingLineItemsActionEnum.DELETE,
    );

    setBilling((prev) => ({
      ...prev,
      lineItems: updatedItems,
      totalAmount: activeItems.reduce(
        (sum, i) => sum + Number(i.totalAmount || 0),
        0,
      ),
    }));
  };

  const handleSubmit = async () => {
    try {
      const startDate = new DateUtils().formatDateYYYYMMDD(
        billing.startDate ?? billingData.billingEntity.startDate,
      );
      const endDate = new DateUtils().formatDateYYYYMMDD(
        billing.endDate ?? billingData.billingEntity.endDate,
      );
      billing.startDate = startDate;
      billing.endDate = endDate;

      const billingRateTenure =
        billing.billingRateTenure ??
        billingData.billingEntity.billingRateTenure;

      if (billing.lineItems) {
        billing.lineItems = billing.lineItems.map((item) => {
          if (item.action === BillingLineItemsActionEnum.DELETE) return item;

          const original = billingData.billingLineItems.find(
            (i) => i.id === item.id,
          );
          const withDates = {
            ...item,
            startDate: new DateUtils().formatDateYYYYMMDD(
              item.startDate ?? original?.startDate ?? startDate,
            ),
            endDate: new DateUtils().formatDateYYYYMMDD(
              item.endDate ?? original?.endDate ?? endDate,
            ),
            quantity: Number(item.quantity ?? original?.quantity ?? 0),
            rateAmount: Number(item.rateAmount ?? original?.rateAmount ?? 0),
            tenureValue: Number(item.tenureValue ?? original?.tenureValue ?? 1),
          };

          return recalculateLineItem(withDates, billingRateTenure);
        });

        billing.totalAmount = billing.lineItems
          .filter((item) => item.action !== BillingLineItemsActionEnum.DELETE)
          .reduce((sum, item) => sum + Number(item.totalAmount ?? 0), 0);
      }
      billing.billingRateTenure = billingRateTenure;

      const updatedBillingRes = await api.patch(
        `${getWebBaseUrl()}/billing/${billingData.billingEntity.id}`,
        {
          ...billing,
          action: BillingActionEnum.EDIT,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      toast.success(ToasterMessage.BILLING_UPDATED);
      billingStore.update(billingData.billingEntity.id, updatedBillingRes.data);
      onClose();
      onSuccess();
    } catch (err) {
      console.error("Failed to update billing", err);
      toast.error(ToasterMessage.BILLING_UPDATE_FAILED);
    }
  };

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
  const visibleLineItems = (billing.lineItems || []).filter(
    (i) => i.action !== BillingLineItemsActionEnum.DELETE,
  );

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xl">
      <DialogTitle>Update Billing</DialogTitle>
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
              onChange={(e) =>
                setBilling({ ...billing, clientId: Number(e.target.value) })
              }
            >
              {clients.map((client) => (
                <MenuItem key={client.id} value={client.id}>
                  {client.name}
                </MenuItem>
              ))}
            </TextField>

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
            <TextField
              select
              label="Billing Rate Tenure"
              name="billingRateTenure"
              fullWidth
              margin="normal"
              value={
                billing.billingRateTenure ??
                billingData.billingEntity.billingRateTenure
              }
              onChange={handleChange}
            >
              {Object.values(BillingRateTenureEnum).map((rate) => (
                <MenuItem key={rate} value={rate}>
                  {rate}
                </MenuItem>
              ))}
            </TextField>

            {(billing.billingRateTenure ??
              billingData.billingEntity.billingRateTenure) ===
              BillingRateTenureEnum.HOURLY && (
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
            />

            <Typography variant="h6" className="mt-4">
              Line Items
            </Typography>

            {billing.lineItems
              ?.map((item, index) => ({ item, index }))
              .filter(
                ({ item }) => item.action !== BillingLineItemsActionEnum.DELETE,
              )
              .map(({ item, index }) => (
                <BillingLineItemRow
                  key={item.id ?? `new-${index}`}
                  item={item}
                  billingTenure={
                    billing.billingRateTenure ??
                    billingData.billingEntity.billingRateTenure
                  }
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
                billNo: billingData.billingEntity.invoiceNo || "DRAFT",
                date: new Date().toLocaleDateString("en-GB"),
                clientName: selectedClient?.name || "",
                startDate: (billing.startDate as string) || "",
                endDate: (billing.endDate as string) || "",
                billingRateTenure:
                  billing.billingRateTenure ??
                  billingData.billingEntity.billingRateTenure,
                discount: Number(billing.discount || 0),
                lineItems: visibleLineItems,
              }}
            />
          </Box>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" color="primary" onClick={handleSubmit}>
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
}
