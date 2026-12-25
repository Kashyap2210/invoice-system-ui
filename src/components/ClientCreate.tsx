import { Box, Button, MenuItem, TextField, Typography } from "@mui/material";
import { type AxiosResponse } from "axios";
import { EntityList, type IClientEntity } from "invoice-system-common";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthProvider";

import { useStore } from "entity-storekit";
import { appRootStore } from "../custom-state-store/app-root-store";
import api from "../helpers/axiosInstance";
import { getWebBaseUrl } from "../helpers/constants";
import { ToasterMessage } from "../helpers/toaster-messages.enum";
import type { IEntityFilterDataHelper } from "../interfaces/props/entitiy-filter-data-helper.props.interface";

export default function CreateClientForm({
  entityFilterDataHelper,
}: IEntityFilterDataHelper) {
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

  const clientStore = appRootStore.getStore(EntityList.CLIENT);
  const clients = useStore(clientStore);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res: AxiosResponse<IClientEntity> = await api.post(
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
      toast.success(ToasterMessage.CLIENT_CREATED);
      clientStore.set(
        entityFilterDataHelper.mergeEntity(EntityList.CLIENT, res.data),
      ); // add to table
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
      toast.error(ToasterMessage.CLIENT_CREATION_FAILED);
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
          select
          label="Reference Client ID"
          name="referenceClientId"
          type="number"
          value={formData.referenceClientId}
          onChange={handleChange}
        >
          {clients.length > 0 ? (
            clients.map((client) => (
              <MenuItem key={client.id} value={client.id}>
                {client.name}
              </MenuItem>
            ))
          ) : (
            <MenuItem>No Clients Registered.</MenuItem>
          )}
        </TextField>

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
