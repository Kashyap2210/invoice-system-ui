import { Add } from "@mui/icons-material";
import {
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
import { RegistryService } from "../../helpers/registry.service";
import { ToasterMessage } from "../../helpers/toaster-messages.enum";
import BillingLineItemRow from "./BillingLineItemRow";

interface Props {
  open: boolean;
  onClose: () => void;
  billingData: IBillingResponse;
  onSuccess: () => void;
}

export default function UpdateBillingForm({
  open,
  onClose,
  billingData,
  onSuccess,
}: Props) {
  const { accessToken } = useAuth();
  // const [inventory, setInventory] = useState<IInventoryEntity[]>([]);
  // const inventoryService = RegistryService.instance.get(EntityList.INVENTORY);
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
      startDate: item.startDate,
      endDate: item.endDate,
      action: BillingLineItemsActionEnum.UNCHANGE,
    })),
    accountNumber: billingData.billingEntity.accountNumber ?? "",
    ifscCode: billingData.billingEntity.ifscCode ?? "",
    gstNumber: billingData.billingEntity.gstNumber ?? "",
  });

  // Fetch clients & inventory

  // const getInventory = async () => {
  //   const inventories: EntityType<EntityList.INVENTORY>[] =
  //     await inventoryService.search(accessToken!);
  //   setInventory(inventories);
  // };
  const billingStore = appRootStore.getStore(EntityList.BILLING);

  const clientStore = appRootStore.getStore(EntityList.CLIENT);
  const clients = useStore(clientStore);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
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
    updated: Partial<IBillingLineItemUpdateDto>
  ) => {
    const updatedItems = [...(billing.lineItems || [])];
    const existing = updatedItems[index];
    const nextAction =
      existing.action === BillingLineItemsActionEnum.CREATE
        ? BillingLineItemsActionEnum.CREATE
        : BillingLineItemsActionEnum.UPDATE;
    updatedItems[index] = { ...existing, ...updated, action: nextAction };
    const activeItems = updatedItems.filter(
      (i) => i.action !== BillingLineItemsActionEnum.DELETE
    );
    setBilling((prev) => ({
      ...prev,
      lineItems: updatedItems,
      totalAmount: activeItems.reduce(
        (sum, i) => sum + Number(i.totalAmount || 0),
        0
      ),
    }));
  };

  const addLineItem = () => {
    setBilling((prev) => ({
      ...prev,
      lineItems: [
        ...(prev.lineItems?.map((item) => ({
          ...item,
          id: item.id,
          billId: item.billId,
          rateAmount: Number(item.rateAmount),
          totalAmount: Number((item.rateAmount ?? 0) * (item.quantity ?? 0)),
          startDate: item.startDate,
          endDate: item.endDate,
        })) || []),
        {
          // id: 0,
          inventoryId: 0,
          description: "",
          rateAmount: 0,
          quantity: 0,
          totalAmount: 0,
          tenureValue: 1,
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
      (i) => i.action !== BillingLineItemsActionEnum.DELETE
    );

    setBilling((prev) => ({
      ...prev,
      lineItems: updatedItems,
      totalAmount: activeItems.reduce(
        (sum, i) => sum + Number(i.totalAmount || 0),
        0
      ),
    }));
  };

  const handleSubmit = async () => {
    try {
      const startDate = new DateUtils().formatDateYYYYMMDD(
        billing.startDate ?? billingData.billingEntity.startDate
      );
      const endDate = new DateUtils().formatDateYYYYMMDD(
        billing.endDate ?? billingData.billingEntity.endDate
      );
      billing.startDate = startDate;
      billing.endDate = endDate;

      const noOfDaysInBilling = new DateUtils().getDaysBetween(
        startDate,
        endDate
      );
      const billingRateTenure =
        billing.billingRateTenure ?? billingData.billingEntity.billingRateTenure;

      let sumOfLineItems = 0;

      if (billing.lineItems) {
        billing.lineItems = billing.lineItems.map((item) => {
          const original = billingData.billingLineItems.find(
            (i) => i.id === item.id
          );
          return {
            ...item,
            startDate: new DateUtils().formatDateYYYYMMDD(
              item.startDate ?? original?.startDate ?? startDate
            ),
            endDate: new DateUtils().formatDateYYYYMMDD(
              item.endDate ?? original?.endDate ?? endDate
            ),
          };
        });

        for (const item of billing.lineItems) {
          if (item.action === BillingLineItemsActionEnum.DELETE) continue;
          const original = billingData.billingLineItems.find(
            (i) => i.id === item.id
          );
          const quantity = item.quantity ?? original?.quantity ?? 0;
          const rateAmount = item.rateAmount ?? original?.rateAmount ?? 0;
          const lineItemEndDate =
            item.endDate ?? original?.endDate ?? endDate;
          const lineItemTotal =
            new DateUtils().getDaysBetween(startDate, endDate) *
            (rateAmount /
              new DateUtils().getDaysInMonthFromYYYYMMDD(lineItemEndDate)) *
            quantity;
          sumOfLineItems += lineItemTotal;
          item.totalAmount = lineItemTotal;
          if (billingRateTenure === BillingRateTenureEnum.MONTHLY) {
            item.tenureValue =
              noOfDaysInBilling /
              new DateUtils().getDaysInMonthFromYYYYMMDD(lineItemEndDate);
          } else if (billingRateTenure === BillingRateTenureEnum.DAILY) {
            item.tenureValue = noOfDaysInBilling;
          } else {
            item.tenureValue = item.tenureValue ?? original?.tenureValue ?? 1;
          }
        }
      }
      billing.totalAmount = sumOfLineItems;
      billing.billingRateTenure = billingRateTenure;

      const updatedBillingRes = await api.patch(
        `${getWebBaseUrl()}/billing/${billingData.billingEntity.id}`,
        {
          ...billing,
          action: BillingActionEnum.EDIT,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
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
      const fetchedClient = await clientService.search(accessToken!, {});
      clientStore.setMany(fetchedClient);
    };

    if (clients.length === 0) {
      getClient();
    }
  }, [clients.length, clientService, clientStore, accessToken]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle>Update Billing</DialogTitle>
      <DialogContent>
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
          .filter(({ item }) => item.action !== BillingLineItemsActionEnum.DELETE)
          .map(({ item, index }) => (
            <BillingLineItemRow
              key={item.id ?? `new-${index}`}
              item={item}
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
