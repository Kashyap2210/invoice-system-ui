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
import type { AxiosResponse } from "axios";
import {
  BillingActionEnum,
  BillingLineItemsActionEnum,
  BillingRateTenureEnum,
  DateUtils,
  EntityFilterDataHelper,
  EntityList,
  type BillingModel,
  type IBillingLineItemCreateDto,
  type IBillingLineItemUpdateDto,
  type IBillingResponse,
  type IBillingUpdateDto,
} from "invoice-system-common";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthProvider";
import { appRootStore } from "../../custom-state-store/app-root-store";
import api from "../../helpers/axiosInstance";
import { getWebBaseUrl } from "../../helpers/constants";
import { normalizeAddress } from "../../helpers/profile.helpers";
import { ToasterMessage } from "../../helpers/toaster-messages.enum";
import { mergeBillingResponseIntoHelper } from "./billing-merge.helper";
import BillingInvoicePreview from "./BillingInvoicePreview";
import BillingLineItemRow from "./BillingLineItemRow";
import { BillingLineItemCreateModel } from "./models/billing-line-item-model";

interface Props {
  open: boolean;
  onClose: () => void;
  billingData: BillingModel;
  entityFilterDataHelper: EntityFilterDataHelper;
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

function getInitialBillingState(billingData: BillingModel): IBillingUpdateDto {
  return {
    startDate: billingData.startDate,
    endDate: billingData.endDate,
    clientId: billingData.clientId,
    invoiceNo: billingData.invoiceNo,
    totalAmount: Number(billingData.totalAmount),
    discount: Number(billingData.discount),
    action: BillingActionEnum.EDIT,
    billingRateTenure: billingData.billingRateTenure,
    lineItems: (billingData.billingLineItems ?? []).map((item) => ({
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
    accountNumber: billingData.accountNumber ?? "",
    ifscCode: billingData.ifscCode ?? "",
    gstNumber: billingData.gstNumber ?? "",
  };
}

export default function UpdateBillingForm({
  open,
  onClose,
  billingData,
  entityFilterDataHelper,
  onSuccess,
}: Props) {
  const { accessToken, organizationDetails, organization } = useAuth();
  const orgDetails = organizationDetails ?? organization;

  const [billing, setBilling] = useState<IBillingUpdateDto>(() =>
    getInitialBillingState(billingData),
  );

  useEffect(() => {
    if (!open) return;
    setBilling(getInitialBillingState(billingData));
  }, [open, billingData]);

  const billingStore = appRootStore.getStore(EntityList.BILLING);
  const clients = entityFilterDataHelper.getEntityFromList(EntityList.CLIENT);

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
      billing.billingRateTenure ?? billingData.billingRateTenure,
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
            prev.billingRateTenure ?? billingData.billingRateTenure,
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
          billId: billingData.id,
          startDate: billingData.startDate,
          endDate: billingData.endDate,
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
        billing.startDate ?? billingData.startDate,
      );
      const endDate = new DateUtils().formatDateYYYYMMDD(
        billing.endDate ?? billingData.endDate,
      );
      billing.startDate = startDate;
      billing.endDate = endDate;

      const billingRateTenure =
        billing.billingRateTenure ?? billingData.billingRateTenure;

      if (billing.lineItems) {
        billing.lineItems = billing.lineItems.map((item) => {
          if (item.action === BillingLineItemsActionEnum.DELETE) return item;

          const original = (billingData.billingLineItems ?? []).find(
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

      const updatedBillingRes: AxiosResponse<IBillingResponse> =
        await api.patch(
          `${getWebBaseUrl()}/billing/${billingData.id}`,
          {
            ...billing,
            action: BillingActionEnum.EDIT,
          },
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );
      toast.success(ToasterMessage.BILLING_UPDATED);
      const mergedBilling = mergeBillingResponseIntoHelper(
        entityFilterDataHelper,
        updatedBillingRes.data,
      );
      billingStore.update(billingData.id, mergedBilling);
      onClose();
      onSuccess();
    } catch (err) {
      console.error("Failed to update billing", err);
      toast.error(ToasterMessage.BILLING_UPDATE_FAILED);
    }
  };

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
              value={billing.billingRateTenure ?? billingData.billingRateTenure}
              onChange={handleChange}
            >
              {Object.values(BillingRateTenureEnum).map((rate) => (
                <MenuItem key={rate} value={rate}>
                  {rate}
                </MenuItem>
              ))}
            </TextField>

            {(billing.billingRateTenure ?? billingData.billingRateTenure) ===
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
                    billing.billingRateTenure ?? billingData.billingRateTenure
                  }
                  entityFilterDataHelper={entityFilterDataHelper}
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
                organizationName: orgDetails?.name || "Your Organization",
                address: normalizeAddress(orgDetails?.address),
                city: orgDetails?.city,
                zipcode: orgDetails?.zipcode,
                state: orgDetails?.state,
                country: orgDetails?.country,
                primaryContactNo: orgDetails?.primaryContactNo,
                secondaryContactNo: orgDetails?.secondaryContactNo,
                email: orgDetails?.email,
                accountNo: orgDetails?.accountNumber,
                ifscCode: orgDetails?.ifscCode,
                gstNo: orgDetails?.gstNumber,
                billNo: billingData.invoiceNo || "DRAFT",
                date: new Date().toLocaleDateString("en-GB"),
                clientName: selectedClient?.name || "",
                startDate: (billing.startDate as string) || "",
                endDate: (billing.endDate as string) || "",
                billingRateTenure:
                  billing.billingRateTenure ?? billingData.billingRateTenure,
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
