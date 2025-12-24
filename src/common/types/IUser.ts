import type { IBaseModel } from './IBaseModel';
import type { IDevice } from './IDevice';

export interface IUser extends IBaseModel {
  email: string;
  devices?: IDevice[];
}
