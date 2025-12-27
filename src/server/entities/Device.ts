import {
  Cascade,
  Entity,
  ManyToOne,
  OneToMany,
  Property,
} from '@mikro-orm/core';

import type { IDevice, IDeviceLog } from '../../common';
import { BaseEntity } from './BaseEntity';
import { DeviceLog } from './DeviceLog';
import type { User } from './User';

@Entity({ tableName: 'devices' })
export class Device extends BaseEntity implements IDevice {
  @Property()
  public deviceIdentifier!: string;

  @Property()
  public deviceName!: string;

  @Property({ nullable: true })
  public deviceSleepTimeout?: number;

  @Property()
  public immichServerUrl!: string;

  @Property()
  public immichApiKey!: string;

  @Property()
  public albumId!: string;

  @Property()
  public albumOrder!: 'desc' | 'asc';

  @Property({ nullable: true })
  public lastAssetId?: string;

  @Property({ nullable: true })
  public albumAssetsChecksum?: string;

  @OneToMany(() => DeviceLog, (log) => log.device, {
    lazy: true,
    cascade: [Cascade.REMOVE],
  })
  public logs?: IDeviceLog[];

  @ManyToOne('User')
  public user?: User;
}
