import type { IBaseModel } from './IBaseModel';
import type { IDeviceLog } from './IDeviceLog';

export interface IDevice extends IBaseModel {
  userId: string;
  deviceIdentifier: string;
  deviceName: string;
  immichServerUrl?: string;
  immichApiKey?: string;
  albumId: string;
  albumOrder: 'asc' | 'desc';
  logs?: IDeviceLog[];
}
