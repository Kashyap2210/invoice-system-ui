import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";
import type { AxiosResponse } from "axios";
import axios from "axios";
import { UserRolesEnum, type IClientEntity } from "invoice-system-common";
import { useState } from "react";
import { useAuth } from "../context/AuthProvider";

interface ClientTableProps {
  clients: IClientEntity[];
  setClients: React.Dispatch<React.SetStateAction<IClientEntity[]>>;
}

export default function ClientTable({ clients, setClients }: ClientTableProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<IClientEntity | null>(
    null
  );
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { user, accessToken } = useAuth();

  const getClients = async () => {
    try {
      const response: AxiosResponse<IClientEntity[]> = await axios.post(
        "http://localhost:3000/api/client/search",
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      setClients(response.data);
    } catch (error) {
      console.error("Failed to fetch clients", error);
    }
  };

  const handleEditClick = (client: IClientEntity) => {
    setSelectedClient(client);
    setEditOpen(true);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedClient) return;
    const { name, value } = e.target;
    setSelectedClient((prev) => prev && { ...prev, [name]: value });
  };

  const handleEditSubmit = async () => {
    if (!selectedClient) return;
    try {
      await axios.patch(
        `http://localhost:3000/api/client/${selectedClient.id}`,
        selectedClient,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      setEditOpen(false);
      await getClients();
    } catch (error) {
      console.error("Failed to update client", error);
    }
  };

  const deleteClient = async () => {
    if (!deleteId) return;
    try {
      await axios.delete(`http://localhost:3000/api/client/${deleteId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setClients((prev) => prev.filter((c) => c.id !== deleteId));
      setDeleteId(null);
    } catch (err) {
      console.error("Failed to delete client", err);
    }
  };

  return (
    <div className="p-4 my-4">
      <Button onClick={getClients} variant="contained" color="primary">
        Get Clients
      </Button>
      <h2 className="text-xl font-semibold mb-4 mt-4">Clients Table</h2>

      <table className="min-w-full border border-gray-300 rounded-xl overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border-b">Action</th>
            <th className="text-left p-2 border-b">ID</th>
            <th className="text-left p-2 border-b">Name</th>
            {/* <th className="text-left p-2 border-b">Reference Client ID</th> */}
            {/* <th className="text-left p-2 border-b">Organization ID</th> */}
            <th className="text-left p-2 border-b">Primary Contact Name</th>
            <th className="text-left p-2 border-b">Primary Contact Number</th>
            <th className="text-left p-2 border-b">Primary Contact Email</th>
            <th className="text-left p-2 border-b">Address</th>
            <th className="text-left p-2 border-b">Zip Code</th>
            <th className="text-left p-2 border-b">City</th>
            <th className="text-left p-2 border-b">State</th>
            <th className="text-left p-2 border-b">Country</th>
            <th className="text-left p-2 border-b">Created On</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client.id} className="hover:bg-gray-50">
              <td className="p-2 border-b text-center">
                {user &&
                  [UserRolesEnum.OWNER, UserRolesEnum.STAFF].includes(
                    user.role
                  ) && (
                    <>
                      <IconButton
                        onClick={() => handleEditClick(client)}
                        size="small"
                        color="primary"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteId(client.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </>
                  )}
              </td>

              <td className="p-2 border-b">{client.id}</td>
              <td className="p-2 border-b">{client.name}</td>
              {/* <td className="p-2 border-b">
                {client.referenceClientId ?? "-"}
              </td> */}
              {/* <td className="p-2 border-b">{client.organizationId}</td> */}
              <td className="p-2 border-b">{client.primaryContactName}</td>
              <td className="p-2 border-b">{client.primaryContactNumber}</td>
              <td className="p-2 border-b">{client.primaryContactEmail}</td>
              <td className="p-2 border-b">{client.address}</td>
              <td className="p-2 border-b">{client.zipCode}</td>
              <td className="p-2 border-b">{client.city}</td>
              <td className="p-2 border-b">{client.state}</td>
              <td className="p-2 border-b">{client.country}</td>
              <td className="p-2 border-b">
                {new Date(client.createdOn).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Edit Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              minHeight: "70vh", // increases dialog height
            },
          },
        }}
      >
        <DialogTitle>Edit Client</DialogTitle>
        <DialogContent
          className="pt-8"
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 2,
          }}
        >
          {selectedClient && (
            <>
              <TextField
                label="Name"
                name="name"
                value={selectedClient.name}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Reference Client ID"
                name="referenceClientId"
                value={selectedClient.referenceClientId ?? ""}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Primary Contact Name"
                name="primaryContactName"
                value={selectedClient.primaryContactName}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Primary Contact Number"
                name="primaryContactNumber"
                value={selectedClient.primaryContactNumber}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Primary Contact Email"
                name="primaryContactEmail"
                value={selectedClient.primaryContactEmail}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Address"
                name="address"
                value={selectedClient.address}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Zip Code"
                name="zipCode"
                value={selectedClient.zipCode}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="City"
                name="city"
                value={selectedClient.city}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="State"
                name="state"
                value={selectedClient.state}
                onChange={handleEditChange}
                fullWidth
              />
              <TextField
                label="Country"
                name="country"
                value={selectedClient.country}
                onChange={handleEditChange}
                fullWidth
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            color="primary"
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Client</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this client?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button onClick={deleteClient} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
