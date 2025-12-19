export interface IResponse {
  message: string;
}

export interface IErrorResponse extends IResponse {
  error: string;
}

export interface IObjectResponse<T> extends IResponse {
  data: T;
}

export interface IArrayResponse<T> extends IResponse {
  data: T[];
}

export interface IPaginatedResponse<T> extends IResponse {
  data: T[];
  total: number;
}
