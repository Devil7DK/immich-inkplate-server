import {
  type CreationOptional,
  DataTypes,
  type InferAttributes,
  type InferCreationAttributes,
  Model,
} from 'sequelize';

import type { IDeviceLog } from '../../common/index.js';
import { sequelize } from '../database.js';
import { Device } from './Device.js';

export class DeviceLog
  extends Model<InferAttributes<DeviceLog>, InferCreationAttributes<DeviceLog>>
  implements IDeviceLog
{
  declare id: CreationOptional<string>;
  declare deviceId: string;
  declare voltage: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

DeviceLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    deviceId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    voltage: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false,
    },
  },
  {
    sequelize,
    timestamps: true,
    tableName: 'device_logs',
  },
);

DeviceLog.belongsTo(Device, { foreignKey: 'deviceId' });
Device.hasMany(DeviceLog, { as: 'logs', foreignKey: 'deviceId' });
