import {
  type CreationOptional,
  DataTypes,
  type InferAttributes,
  type InferCreationAttributes,
  Model,
} from 'sequelize';

import type { IDevice, IDeviceLog } from '../../common/index.js';
import { sequelize } from '../database.js';
import { User } from './User.js';

export class Device
  extends Model<InferAttributes<Device>, InferCreationAttributes<Device>>
  implements IDevice
{
  declare id: CreationOptional<string>;
  declare userId: string;
  declare deviceIdentifier: string;
  declare deviceName: string;
  declare immichServerUrl?: string;
  declare immichApiKey?: string;
  declare albumId: string;
  declare albumOrder: 'desc' | 'asc';
  declare logs?: IDeviceLog[] | undefined;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Device.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    deviceIdentifier: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    deviceName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    immichServerUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    immichApiKey: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    albumId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    albumOrder: {
      type: DataTypes.ENUM('asc', 'desc'),
      allowNull: false,
      defaultValue: 'desc',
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
    tableName: 'devices',
  },
);

Device.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Device, { as: 'devices', foreignKey: 'userId' });
