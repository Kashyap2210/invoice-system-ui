import type { ICategoryEntity, IInventoryEntity } from "invoice-system-common";
import type React from "react";

export interface IInventoryCreateFormProps {
  setInventory: React.Dispatch<React.SetStateAction<IInventoryEntity[]>>;
  category: ICategoryEntity[];
}

export interface IInventoryTableProps {
  inventory: IInventoryEntity[];
  setInventory: React.Dispatch<React.SetStateAction<IInventoryEntity[]>>;
  getInventory(): void;
}
