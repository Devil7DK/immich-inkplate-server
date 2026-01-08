import type { IBaseModel } from './IBaseModel';
import type { IDeviceLog } from './IDeviceLog';
import type { IImmichServerInfo } from './IImmichServerInfo';

export interface IDevice extends IBaseModel, IImmichServerInfo {
  deviceIdentifier: string;
  deviceName: string;
  deviceSleepTimeout?: number;
  albumId: string;
  albumOrder: 'asc' | 'desc';
  timezone: string;
  deepSleepStartTime?: string;
  deepSleepEndTime?: string;
  logs?: IDeviceLog[];
}
