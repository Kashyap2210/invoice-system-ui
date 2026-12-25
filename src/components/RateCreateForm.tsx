import { Box, Button, MenuItem, TextField, Typography } from "@mui/material";
import { type AxiosResponse } from "axios";
import {
  type IRateEntity,
  CurrencyEnum,
  EntityList,
} from "invoice-system-common";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";

import { appRootStore } from "../custom-state-store/app-root-store";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { ToasterMessage } from "../helpers/toaster-messages.enum";
import type { IRateCreateFormProps } from "../interfaces/props/rates.props.interface";
import type { RateStore } from "../stores/rate.store";

export default function RateCreateForm({
  entityFilterDataHelper,
}: IRateCreateFormProps) {
  const [formData, setFormData] = useState({
    currency: "" as keyof typeof CurrencyEnum | "",
    inventoryId: "",
    rate: "",
    startDate: "",
    endDate: "",
  });

  const rateStore: RateStore = appRootStore.getStore(EntityList.RATE);

  const inventory = entityFilterDataHelper.getEntityFromList(
    EntityList.INVENTORY,
  );

  const { accessToken } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res: AxiosResponse<IRateEntity> = await api.post(
        `${getWebBaseUrl()}/rate`,
        {
          currency: formData.currency,
          inventoryId: Number(formData.inventoryId),
          rate: Number(formData.rate),
          startDate: formData.startDate,
          endDate: formData.endDate,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      toast.success(ToasterMessage.RATE_CREATED);
      rateStore.set(
        entityFilterDataHelper.mergeEntity(EntityList.RATE, res.data),
      );
      setFormData({
        currency: "",
        inventoryId: "",
        rate: "",
        startDate: "",
        endDate: "",
      });
    } catch (err) {
      console.error(err);
      toast.error(ToasterMessage.RATE_CREATION_FAILED);
    }
  };

  return (
    <div className="mb-8">
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          maxWidth: 800,
          mx: "auto",
          mt: 4,
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 2,
        }}
      >
        <Typography variant="h5" sx={{ gridColumn: "span 2" }}>
          Add Rate
        </Typography>

        <TextField
          select
          label="Currency"
          name="currency"
          value={formData.currency}
          onChange={handleChange}
          required
        >
          {Object.keys(CurrencyEnum).map((cur) => (
            <MenuItem key={cur} value={cur}>
              {cur}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Select Inventory"
          name="inventoryId"
          value={formData.inventoryId}
          onChange={handleChange}
          required
        >
          {inventory.length > 0 ? (
            inventory.map((inv) => (
              <MenuItem key={inv.id} value={inv.id}>
                {inv.name}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>No inventory available</MenuItem>
          )}
        </TextField>

        <TextField
          label="Rate"
          name="rate"
          type="number"
          value={formData.rate}
          onChange={handleChange}
          required
        />

        <TextField
          label="Start Date (YYYYMMDD)"
          name="startDate"
          value={formData.startDate}
          onChange={handleChange}
          required
        />
        <TextField
          label="End Date (YYYYMMDD)"
          name="endDate"
          value={formData.endDate}
          onChange={handleChange}
          required
        />

        <Box
          sx={{
            gridColumn: "span 2",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button type="submit" variant="contained" color="primary">
            Create Rate
          </Button>
        </Box>
      </Box>
    </div>
  );
}
