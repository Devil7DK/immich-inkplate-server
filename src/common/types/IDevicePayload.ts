import type { IDevice } from './IDevice';

export type IDevicePayload = Omit<
  IDevice,
  'id' | 'createdAt' | 'updatedAt' | 'logs' | 'userId'
>;
