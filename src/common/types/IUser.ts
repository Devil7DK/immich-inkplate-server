import type { IBaseModel } from './IBaseModel';
import type { IDevice } from './IDevice';
import type { IImmichServerInfo } from './IImmichServerInfo';

export interface IUser extends IBaseModel, Partial<IImmichServerInfo> {
  email: string;
  devices?: IDevice[];
}
