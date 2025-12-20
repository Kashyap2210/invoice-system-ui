import { Box, Button } from "@mui/material";
import { EntityList, type EntityType } from "invoice-system-common";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthProvider";

import { appRootStore } from "../custom-state-store/app-root-store";
import { RegistryService } from "../helpers/registry.service";
import CreateClientForm from "./ClientCreate";
import ClientTable from "./ClientTable";

export default function ClientsPage() {
  const [showForm, setShowForm] = useState(false);
  const { accessToken } = useAuth();
  const clientService = RegistryService.instance.get(EntityList.CLIENT);
  const clientStore = appRootStore.getStore(EntityList.CLIENT);

  const getClients = async () => {
    try {
      const clients: EntityType<EntityList.CLIENT>[] =
        await clientService.search(accessToken!, {});
      // setClients(clients);
      clientStore.setMany(clients);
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

      {showForm && <CreateClientForm />}

      <ClientTable
      // clients={clients}
      // setClients={setClients}
      // getClients={getClients}
      />
    </div>
  );
}
