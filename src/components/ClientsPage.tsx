import type { IClientEntity } from "invoice-system-common";
import { useState } from "react";
import CreateClientForm from "./ClientCreate";
import ClientTable from "./ClientTable";
import { Box, Button } from "@mui/material";

export default function ClientsPage() {
  const [clients, setClients] = useState<IClientEntity[]>([]);
  const [showForm, setShowForm] = useState(false);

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

      <ClientTable clients={clients} setClients={setClients} />
    </div>
  );
}
