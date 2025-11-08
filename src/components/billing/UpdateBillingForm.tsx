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
import axios, { type AxiosResponse } from "axios";
import {
  BillingActionEnum,
  BillingLineItemsActionEnum,
  EntityList,
  type EntityType,
  type IBillingLineItemUpdateDto,
  type IBillingResponse,
  type IBillingUpdateDto,
  type IClientEntity,
  type IInventoryEntity,
} from "invoice-system-common";
import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthProvider";
import { getWebBaseUrl } from "../../helpers/constants";
import BillingLineItemRow from "./BillingLineItemRow";
import { RegistryService } from "../../helpers/registry.service";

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
  const [clients, setClients] = useState<IClientEntity[]>([]);
  const [inventory, setInventory] = useState<IInventoryEntity[]>([]);
  const inventoryService = RegistryService.instance.get(EntityList.INVENTORY);

  const [billing, setBilling] = useState<IBillingUpdateDto>({
    startDate: billingData.billingEntity.startDate,
    endDate: billingData.billingEntity.endDate,
    clientId: billingData.billingEntity.clientId,
    invoiceNo: billingData.billingEntity.invoiceNo,
    totalAmount: Number(billingData.billingEntity.totalAmount),
    discount: Number(billingData.billingEntity.discount),
    action: BillingActionEnum.EDIT,
    lineItems: billingData.billingLineItems.map((item) => ({
      id: item.id,
      description: item.description,
      inventoryId: item.inventoryId,
      quantity: item.quantity,
      rateAmount: Number(item.rateAmount),
      totalAmount: Number(item.totalAmount),
      tenureValue: item.tenureValue,
      action: BillingLineItemsActionEnum.UNCHANGE,
    })),
    accountNumber: billingData.billingEntity.accountNumber ?? "",
    ifscCode: billingData.billingEntity.ifscCode ?? "",
    gstNumber: billingData.billingEntity.gstNumber ?? "",
  });

  // Fetch clients & inventory
  const getClients = async () => {
    try {
      const res: AxiosResponse<IClientEntity[]> = await axios.post(
        `${getWebBaseUrl()}/client/search`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setClients(res.data);
    } catch (e) {
      console.error("Failed to fetch clients", e);
    }
  };

  const getInventory = async () => {
    try {
      const inventories: EntityType<EntityList.INVENTORY>[] =
        await inventoryService.search(accessToken!);
      // const response: AxiosResponse<IInventoryEntity[]> = await axios.post(
      //   `${getWebBaseUrl()}/inventory/search`,
      //   {},
      //   { headers: { Authorization: `Bearer ${accessToken}` } }
      // );
      setInventory(inventories);
    } catch (error) {
      console.error("Failed to fetch inventory", error);
    }
  };

  useEffect(() => {
    if (open) {
      getClients();
      getInventory();
    }
  }, [open]);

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
    updatedItems[index] = { ...updatedItems[index], ...updated };
    setBilling((prev) => ({
      ...prev,
      lineItems: updatedItems,
      totalAmount: updatedItems.reduce(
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
    updatedItems.splice(index, 1);
    setBilling((prev) => ({ ...prev, lineItems: updatedItems }));
  };

  const handleSubmit = async () => {
    try {
      await axios.patch(
        `${getWebBaseUrl()}/billing/${billingData.billingEntity.id}`,
        {
          ...billing,
          action: BillingActionEnum.EDIT,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      onClose();
      onSuccess();
    } catch (err) {
      console.error("Failed to update billing", err);
    }
  };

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

        {billing.lineItems?.map((item, index) => (
          <BillingLineItemRow
            key={index}
            item={item}
            onChange={(updated) => handleLineItemChange(index, updated)}
            onRemove={() => removeLineItem(index)}
            inventoryList={inventory}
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
