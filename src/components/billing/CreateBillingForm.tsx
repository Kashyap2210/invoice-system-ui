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
import { type AxiosResponse } from "axios";
import {
  BillingRateTenureEnum,
  DateUtils,
  EntityList,
  type IBillingCreateDtoV2,
  type IBillingLineItemCreateDto,
  type IBillingResponse,
} from "invoice-system-common";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthProvider";
import { appRootStore } from "../../custom-state-store/app-root-store";
import { useStore } from "../../custom-state-store/useStore";
import api from "../../helpers/axiosInstance";
import { getWebBaseUrl } from "../../helpers/constants";
import { RegistryService } from "../../helpers/registry.service";
import { ToasterMessage } from "../../helpers/toaster-messages.enum";
import BillingLineItemRow from "./BillingLineItemRow";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function CreateBillingForm({ open, onClose }: Props) {
  const { user, accessToken } = useAuth();
  // const [inventory, setInventory] = useState<IInventoryEntity[]>([]);
  // const inventoryService = RegistryService.instance.get(EntityList.INVENTORY);
  const clientService = RegistryService.instance.get(EntityList.CLIENT);

  const clientStore = appRootStore.getStore(EntityList.CLIENT);
  const clients = useStore(clientStore);
  const billingStore = appRootStore.getStore(EntityList.BILLING);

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
    getInitialBillingState()
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setBilling((prev) => ({ ...prev, [name]: value }));
  };

  const handleLineItemChange = (
    index: number,
    updated: Partial<IBillingLineItemCreateDto>
  ) => {
    const updatedItems = [...billing.lineItems];
    updatedItems[index] = { ...updatedItems[index], ...updated };
    setBilling((prev) => ({ ...prev, lineItems: updatedItems }));

    // update total amount
    const total = updatedItems.reduce(
      (sum, item) => sum + Number(item.totalAmount || 0),
      0
    );
    const net = billing.discount
      ? total - (total * billing.discount) / 100
      : total;
    setBilling((prev) => ({
      ...prev,
      totalAmount: total,
      netBillingAmount: net,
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
          quantity: 0,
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

  // const getClients = async () => {
  //   try {
  //     const clients: EntityType<EntityList.CLIENT>[] =
  //       await clientService.search(accessToken!);
  //     setClients(clients);
  //   } catch (error) {
  //     console.error("Failed to fetch clients", error);
  //   }
  // };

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
      // console.log("billing", billing);
      // console.log("billing.startDate", billing.startDate);
      // console.log(
      //   "tenure",
      //   Number(billing.endDate) - Number(billing.startDate)
      // );

      billing.startDate = new DateUtils().formatDateYYYYMMDD(billing.startDate);
      billing.endDate = new DateUtils().formatDateYYYYMMDD(billing.endDate);

      // console.log("billing", Number(billing.startDate));

      const noOfDaysInBilling = new DateUtils().getDaysBetween(
        billing.startDate,
        billing.endDate
      );
      // console.log("noOfDaysInBilling", noOfDaysInBilling);

      billing.lineItems = billing.lineItems.map((item) => ({
        ...item,
        startDate: new DateUtils().formatDateYYYYMMDD(item.startDate),
        endDate: new DateUtils().formatDateYYYYMMDD(item.endDate),
      }));

      let sumOfLineItems = 0;
      // console.log(getDaysInMonthFromYYYYMMDD(billing.endDate));
      for (const item of billing.lineItems) {
        // console.log("item.rateAmount", item.rateAmount);
        const lineItemTotal =
          new DateUtils().getDaysBetween(billing.startDate, billing.endDate) *
          (item.rateAmount! /
            new DateUtils().getDaysInMonthFromYYYYMMDD(item.endDate)) *
          item.quantity; // per day
        sumOfLineItems += lineItemTotal;
        item.totalAmount = lineItemTotal;
        if (billing.billingRateTenure === BillingRateTenureEnum.MONTHLY) {
          item.tenureValue =
            noOfDaysInBilling /
            new DateUtils().getDaysInMonthFromYYYYMMDD(item.endDate);
        } else if (billing.billingRateTenure === BillingRateTenureEnum.DAILY) {
          item.tenureValue = noOfDaysInBilling;
        }
      }
      billing.totalAmount = sumOfLineItems;

      // console.log("sumOfLineItems", sumOfLineItems);
      // console.log("billling after the editing", billing);

      const response: AxiosResponse<IBillingResponse> = await api.post(
        `${getWebBaseUrl()}/billing`,
        {
          ...billing,
          organizationId: user?.organizationId,
          referenceClientId: 1,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      toast.success(ToasterMessage.BILLING_CREATED);
      billingStore.set(response.data);
      onClose();
    } catch (err) {
      console.error("Failed to create billing", err);
      toast.error(ToasterMessage.BILLING_CREATION_FAILED);
    }
  };

  // const getInventory = async () => {
  //   try {
  //     const inventories: EntityType<EntityList.INVENTORY>[] =
  //       await inventoryService.search(accessToken!);
  //     setInventory(inventories);
  //   } catch (error) {
  //     console.error("Failed to fetch inventory", error);
  //   }
  // };

  useEffect(() => {
    if (!open) return;

    // Reset state
    setBilling(getInitialBillingState());

    // Fetch required data in parallel
    // getClients();
    // getInventory();
  }, [open]);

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
      <DialogTitle>Generate Billing</DialogTitle>
      <DialogContent>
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

        <Typography variant="h6" className="mt-4">
          Line Items
        </Typography>
        {billing.lineItems.map((item, index) => (
          <BillingLineItemRow
            key={index}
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
          Generate
        </Button>
      </DialogActions>
    </Dialog>
  );
}
