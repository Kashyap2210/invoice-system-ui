import type { IClientEntity } from "invoice-system-common";
import { useEffect, useState } from "react";
import CreateClientForm from "./ClientCreate";
import ClientTable from "./ClientTable";
import { Box, Button } from "@mui/material";
import type { AxiosResponse } from "axios";
import axios from "axios";
import { useAuth } from "../context/AuthProvider";

export default function ClientsPage() {
  const [clients, setClients] = useState<IClientEntity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { accessToken } = useAuth();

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

  // Fetch on mount
  useEffect(() => {
    getClients();
  }, []);

  return (
    <div className="my-8 mx-4">
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setShowForm((prev) => !prev)}
        >
          {showForm ? "Close Form" : "Create Client"}
        </Button>
      </Box>

      {showForm && <CreateClientForm setClients={setClients} />}

      <ClientTable
        clients={clients}
        setClients={setClients}
        getClients={getClients}
      />
    </div>
  );
}
