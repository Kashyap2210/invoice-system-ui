import type { CurrencyEnum } from "invoice-system-common";
import type { IEntityFilterDataHelper } from "./entitiy-filter-data-helper.props.interface";

export interface Lorem<T> {
  label: string;
  value: T[keyof T];
}

export interface IRateCreateFormProps extends IEntityFilterDataHelper {
  currencyOptions: Lorem<CurrencyEnum>[];
}

export interface IRateTableProps extends IEntityFilterDataHelper {
  currencyOptions: Lorem<CurrencyEnum>[];
}
