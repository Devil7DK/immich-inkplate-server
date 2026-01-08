import { Router } from 'express';

import {
  DevicePayload,
  type IArrayResponse,
  type IDeviceLog,
  type IPaginatedResponse,
} from '../../common/index.js';
import { Device, DeviceLog, User } from '../entities/index.js';
import { authorized, validate } from '../middlewares/index.js';

export const Devices = Router();

Devices.get('/', authorized, async (req, res) => {
  const userId = req.user!.id;

  const devices = await req.orm.em.find(Device, {
    user: req.orm.em.getReference(User, userId),
  });

  res.json({
    data: devices,
    message: 'Successfully fetched devices!',
  } as IArrayResponse<Device>);
});

Devices.get('/:id', authorized, async (req, res) => {
  const userId = req.user!.id;
  const deviceId = req.params.id;

  const device = await req.orm.em.findOne(Device, {
    id: deviceId,
    user: req.orm.em.getReference(User, userId),
  });

  if (!device) {
    return res.status(404).json({ message: 'Device not found!' });
  }

  res.json({
    data: device,
    message: 'Successfully fetched device!',
  });
});

Devices.get('/:id/logs', authorized, async (req, res) => {
  const userId = req.user!.id;
  const deviceId = req.params.id;

  const limit = parseInt(req.query.limit as string);
  const offset = parseInt(req.query.offset as string);

  const device = await req.orm.em.findOne(Device, {
    id: deviceId,
    user: req.orm.em.getReference(User, userId),
  });

  if (!device) {
    return res.status(404).json({ message: 'Device not found!' });
  }

  const [logs, total] = await req.orm.em.findAndCount(
    DeviceLog,
    {
      device: req.orm.em.getReference(Device, deviceId),
    },
    {
      orderBy: { createdAt: 'ASC' },
      limit: !isNaN(limit) ? limit : undefined,
      offset: !isNaN(offset) ? offset : undefined,
    },
  );

  const result: IPaginatedResponse<IDeviceLog> = {
    data: logs,
    total,
    message: 'Successfully fetched device logs!',
  };

  res.json(result);
});

Devices.get('/:id/current-asset', authorized, async (req, res) => {
  const userId = req.user!.id;
  const deviceId = req.params.id;

  const device = await req.orm.em.findOne(
    Device,
    {
      id: deviceId,
      user: req.orm.em.getReference(User, userId),
    },
    {
      fields: ['lastAssetId'],
    },
  );

  if (!device) {
    return res.status(404).json({ message: 'Device not found!' });
  }

  res.json({
    data: device.lastAssetId,
    message: "Successfully fetched device's current asset!",
  });
});

Devices.post(
  '/',
  authorized,
  validate({ body: DevicePayload }),
  async (req, res) => {
    const userId = req.user!.id;
    const payload = req.body;

    const existingDevice = await req.orm.em.findOne(Device, {
      deviceIdentifier: payload.deviceIdentifier,
    });

    if (existingDevice) {
      if (existingDevice.user?.id === userId) {
        return res
          .status(409)
          .json({ message: 'You have already registered this device!' });
      }

      return res.status(409).json({
        message:
          'This device identifier is already registered by another user!',
      });
    }

    const newDevice = await req.orm.em.create(Device, {
      ...payload,
      user: req.orm.em.getReference(User, userId),
    });

    await req.orm.em.flush();

    req.io.to(`user-${userId}`).emit('refresh-devices');

    res.status(201).json({
      data: newDevice,
      message: 'Successfully registered device!',
    });
  },
);

Devices.put(
  '/:id',
  authorized,
  validate({ body: DevicePayload }),
  async (req, res) => {
    const userId = req.user!.id;
    const deviceId = req.params.id;
    const payload = req.body;

    const device = await req.orm.em.findOne(Device, {
      id: deviceId,
      user: req.orm.em.getReference(User, userId),
    });

    if (!device) {
      return res.status(404).json({ message: 'Device not found!' });
    }

    await req.orm.em.assign(device, payload);
    await req.orm.em.flush();

    req.io.to(`user-${userId}`).emit('refresh-devices');

    res.json({
      data: device,
      message: 'Successfully updated device!',
    });
  },
);

Devices.delete('/:id', authorized, async (req, res) => {
  const userId = req.user!.id;
  const deviceId = req.params.id;

  const device = await req.orm.em.findOne(Device, {
    id: deviceId,
    user: req.orm.em.getReference(User, userId),
  });

  if (!device) {
    return res.status(404).json({ message: 'Device not found!' });
  }

  await req.orm.em.remove(device);
  await req.orm.em.flush();

  req.io.to(`user-${userId}`).emit('refresh-devices');

  res.json({ message: 'Successfully deleted device!' });
});

Devices.delete('/:id/logs', authorized, async (req, res) => {
  const userId = req.user!.id;
  const deviceId = req.params.id;

  const device = await req.orm.em.findOne(Device, {
    id: deviceId,
    user: req.orm.em.getReference(User, userId),
  });

  if (!device) {
    return res.status(404).json({ message: 'Device not found!' });
  }

  await req.orm.em.nativeDelete(DeviceLog, { device: deviceId });
  await req.orm.em.flush();

  req.io.to(`user-${userId}`).emit('refresh-logs', { deviceId });

  res.json({ message: 'Successfully deleted device logs!' });
});

Devices.get('/:id/reset', authorized, async (req, res) => {
  const userId = req.user!.id;
  const deviceId = req.params.id;

  const device = await req.orm.em.findOne(Device, {
    id: deviceId,
    user: req.orm.em.getReference(User, userId),
  });

  if (!device) {
    return res.status(404).json({ message: 'Device not found!' });
  }

  req.orm.em.assign(device, {
    lastAssetId: null,
  });
  await req.orm.em.flush();

  const toUser = req.io.to(`user-${userId}`);
  toUser.emit('refresh-devices');
  toUser.emit('current-asset', { deviceId, assetId: null });

  res.json({ message: 'Device state reset' });
});
