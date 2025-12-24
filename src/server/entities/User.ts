import { Entity, OneToMany, Property } from '@mikro-orm/core';

import type { IUser } from '../../common/index.js';
import { BaseEntity } from './BaseEntity.js';
import { Device } from './Device.js';

@Entity({ tableName: 'users' })
export class User extends BaseEntity implements IUser {
  @Property({ unique: true })
  public email!: string;

  @Property()
  public password!: string;

  @OneToMany(() => Device, (device) => device.user, { lazy: true })
  public devices?: Device[];
}
