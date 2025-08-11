import type { CurrencyEnum, IRateEntity } from "invoice-system-common";

export interface Lorem<T> {
  label: string;
  value: T[keyof T];
}

export interface RateCreateFormProps {
  setRates: React.Dispatch<React.SetStateAction<IRateEntity[]>>;
  currencyOptions: Lorem<CurrencyEnum>[];
}

export interface RateTableProps {
  rates: IRateEntity[];
  setRates: React.Dispatch<React.SetStateAction<IRateEntity[]>>;
  currencyOptions: Lorem<CurrencyEnum>[];
}
