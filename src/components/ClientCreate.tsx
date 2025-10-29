import { Box, Button, TextField, Typography } from "@mui/material";
import axios, { type AxiosResponse } from "axios";
import type { IClientEntity } from "invoice-system-common";
import React, { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { getWebBaseUrl } from "../helpers/constants";
import type { ClientCreateFormProps } from "../interfaces/props/clients.props.interface";

export default function CreateClientForm({
  setClients,
}: ClientCreateFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    referenceClientId: "",
    primaryContactName: "",
    primaryContactNumber: "",
    primaryContactEmail: "",
    address: "",
    zipCode: "",
    city: "",
    state: "",
    country: "",
  });
  const { accessToken } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res: AxiosResponse<IClientEntity> = await axios.post(
        `${getWebBaseUrl()}/client`,
        {
          ...formData,
          referenceClientId: formData.referenceClientId
            ? Number(formData.referenceClientId)
            : null,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const newClient = res.data;
      setClients((prev: IClientEntity[]) => [...prev, newClient]); // add to table
      alert("Client created successfully!");
      setFormData({
        name: "",
        referenceClientId: "",
        primaryContactName: "",
        primaryContactNumber: "",
        primaryContactEmail: "",
        address: "",
        zipCode: "",
        city: "",
        state: "",
        country: "",
      });
    } catch (err) {
      console.error(err);
      alert("Failed to create client.");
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
          Add Client
        </Typography>

        <TextField
          label="Client Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <TextField
          label="Reference Client ID"
          name="referenceClientId"
          type="number"
          value={formData.referenceClientId}
          onChange={handleChange}
        />

        <TextField
          label="Primary Contact Name"
          name="primaryContactName"
          value={formData.primaryContactName}
          onChange={handleChange}
          required
        />
        <TextField
          label="Primary Contact Number"
          name="primaryContactNumber"
          value={formData.primaryContactNumber}
          onChange={handleChange}
          required
        />

        <TextField
          label="Primary Contact Email"
          name="primaryContactEmail"
          type="email"
          value={formData.primaryContactEmail}
          onChange={handleChange}
          required
        />
        <TextField
          label="Address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          required
        />

        <TextField
          label="Zip Code"
          name="zipCode"
          value={formData.zipCode}
          onChange={handleChange}
          required
        />
        <TextField
          label="City"
          name="city"
          value={formData.city}
          onChange={handleChange}
          required
        />

        <TextField
          label="State"
          name="state"
          value={formData.state}
          onChange={handleChange}
          required
        />
        <TextField
          label="Country"
          name="country"
          value={formData.country}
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
            Create Client
          </Button>
        </Box>
      </Box>
    </div>
  );
}
