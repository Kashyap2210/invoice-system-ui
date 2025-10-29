import { Box, Button, MenuItem, TextField, Typography } from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import { type IRateEntity, CurrencyEnum } from "invoice-system-common";
import React, { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import type { IRateCreateFormProps } from "../interfaces/props/rates.props.interface";
import { getWebBaseUrl } from "../helpers/constants";

export default function RateCreateForm({ setRates }: IRateCreateFormProps) {
  const [formData, setFormData] = useState({
    currency: "" as keyof typeof CurrencyEnum | "",
    inventoryId: "",
    rate: "",
    startDate: "",
    endDate: "",
  });

  const { accessToken } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res: AxiosResponse<IRateEntity> = await axios.post(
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
        }
      );
      const newRate = res.data;
      setRates((prev) => [...prev, newRate]);
      alert("Rate created successfully!");
      setFormData({
        currency: "",
        inventoryId: "",
        rate: "",
        startDate: "",
        endDate: "",
      });
    } catch (err) {
      console.error(err);
      alert("Failed to create rate.");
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
          label="Inventory ID"
          name="inventoryId"
          type="number"
          value={formData.inventoryId}
          onChange={handleChange}
          required
        />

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
