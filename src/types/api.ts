export interface IApiMeta {
  statusCode: number;
  timestamp: string;
}

export interface IApiResponse<T> {
  data: T;
  meta: IApiMeta;
}
