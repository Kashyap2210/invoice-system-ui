import type { IUserEntity } from "invoice-system-common";

export interface IUserCreateFormProps {
  setUser: React.Dispatch<React.SetStateAction<IUserEntity[]>>;
}

export interface IUserTableProps {
  user: IUserEntity[];
  setUser: React.Dispatch<React.SetStateAction<IUserEntity[]>>;
  getUser(): void;
}
