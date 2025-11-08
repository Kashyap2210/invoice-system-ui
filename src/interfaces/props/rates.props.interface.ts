import type {
  CurrencyEnum,
  IInventoryEntity,
  IRateEntity,
} from "invoice-system-common";

export interface Lorem<T> {
  label: string;
  value: T[keyof T];
}

export interface IRateCreateFormProps {
  setRates: React.Dispatch<React.SetStateAction<IRateEntity[]>>;
  currencyOptions: Lorem<CurrencyEnum>[];
  inventory: IInventoryEntity[];
}

export interface IRateTableProps {
  rates: IRateEntity[];
  setRates: React.Dispatch<React.SetStateAction<IRateEntity[]>>;
  currencyOptions: Lorem<CurrencyEnum>[];
  getRates(): void;
  getInventory(): void;
}
