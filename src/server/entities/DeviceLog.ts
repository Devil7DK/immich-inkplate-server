import { Entity, ManyToOne, Property } from '@mikro-orm/core';

import type { IDeviceLog } from '../../common';
import { BaseEntity } from './BaseEntity';
import { type Device } from './Device';

@Entity({ tableName: 'device_logs' })
export class DeviceLog extends BaseEntity implements IDeviceLog {
  @Property()
  public voltage!: number;

  public deviceId!: string;

  @ManyToOne('Device', { foreignKeyName: 'deviceId' })
  public device?: Device;
}
