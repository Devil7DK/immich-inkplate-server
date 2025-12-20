import { OptionalProps, PrimaryKey, Property } from '@mikro-orm/core';
import { v4 } from 'uuid';

import type { IBaseModel } from '../../common/index.js';

export class BaseEntity implements IBaseModel {
  [OptionalProps]?: 'createdAt' | 'updatedAt';

  @PrimaryKey({ type: 'uuid' })
  public id: string = v4();

  @Property({ onCreate: () => new Date() })
  public createdAt: Date = new Date();

  @Property({ onCreate: () => new Date(), onUpdate: () => new Date() })
  public updatedAt: Date = new Date();
}
