import * as Yup from 'yup';

import type { IDevicePayload } from '../types/index.js';
import { ImmichServerInfo } from './ImmichServerInfo.js';

export const DevicePayload = Yup.object<IDevicePayload>()
  .shape({
    deviceIdentifier: Yup.string().required('Device identifier is required!'),
    deviceName: Yup.string().required('Device name is required!'),
    deviceSleepTimeout: Yup.number()
      .min(0, 'Device sleep timeout must be at least 0!')
      .nullable(),
    albumId: Yup.string().required('Album ID is required!'),
    albumOrder: Yup.mixed<'asc' | 'desc'>()
      .oneOf(['asc', 'desc'])
      .required('Album order is required!'),
  })
  .concat(ImmichServerInfo);
