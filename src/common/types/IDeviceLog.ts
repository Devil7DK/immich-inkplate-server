import type { IBaseModel } from './IBaseModel';

export interface IDeviceLog extends IBaseModel {
  voltage: number;
  deviceId: string;
}
