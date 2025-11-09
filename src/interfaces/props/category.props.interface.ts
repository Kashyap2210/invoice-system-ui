import type { ICategoryEntity } from "invoice-system-common";

export interface ICategoryCreateFormProps {
  // setCategory: React.Dispatch<React.SetStateAction<ICategoryEntity[]>>;
}

export interface ICategoryTableProps {
  category: ICategoryEntity[];
  // setCategory: React.Dispatch<React.SetStateAction<ICategoryEntity[]>>;
  getCategory(): void;
}
