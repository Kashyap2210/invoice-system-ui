import type { ICategoryEntity } from "invoice-system-common";

export interface IInventoryCreateFormProps {
  category: ICategoryEntity[];
}

export interface IInventoryTableProps {
  category: ICategoryEntity[];
  getInventory(): void;
  getCategory(): void;
}
