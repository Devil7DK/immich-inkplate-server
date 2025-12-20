import { Router } from 'express';

import { DevicePayload, type IArrayResponse } from '../../common/index.js';
import { authorized, validate } from '../middlewares/index.js';
import { Device } from '../models/index.js';

export const Devices = Router();

Devices.get('/', authorized, async (req, res) => {
  const userId = req.user!.id;

  const devices = await Device.findAll({ where: { userId } });

  res.json({
    data: devices,
    message: 'Successfully fetched devices!',
  } as IArrayResponse<Device>);
});

Devices.post(
  '/',
  authorized,
  validate({ body: DevicePayload }),
  async (req, res) => {
    const userId = req.user!.id;
    const payload = req.body;

    const existingDevice = await Device.findOne({
      where: {
        deviceIdentifier: payload.deviceIdentifier,
      },
    });

    if (existingDevice) {
      if (existingDevice.userId === userId) {
        return res
          .status(409)
          .json({ message: 'You have already registered this device!' });
      }

      return res.status(409).json({
        message:
          'This device identifier is already registered by another user!',
      });
    }

    const newDevice = await Device.create({
      ...payload,
      userId,
    });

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

    const device = await Device.findOne({ where: { id: deviceId, userId } });

    if (!device) {
      return res.status(404).json({ message: 'Device not found!' });
    }

    await device.update({
      ...payload,
    });

    res.json({
      data: device,
      message: 'Successfully updated device!',
    });
  },
);

Devices.delete('/:id', authorized, async (req, res) => {
  const userId = req.user!.id;
  const deviceId = req.params.id;

  const device = await Device.findOne({ where: { id: deviceId, userId } });

  if (!device) {
    return res.status(404).json({ message: 'Device not found!' });
  }

  await device.destroy();
  res.json({ message: 'Successfully deleted device!' });
});
