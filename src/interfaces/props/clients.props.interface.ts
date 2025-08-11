import type { IClientEntity } from "invoice-system-common";

export interface ClientTableProps {
  clients: IClientEntity[];
  setClients: React.Dispatch<React.SetStateAction<IClientEntity[]>>;
}

export interface ClientCreateFormProps {
  setClients: React.Dispatch<React.SetStateAction<IClientEntity[]>>;
}
