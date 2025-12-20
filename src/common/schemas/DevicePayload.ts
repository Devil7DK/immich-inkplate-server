import * as Yup from 'yup';

import type { IDevicePayload, IUser } from '../types/index.js';
import { ImmichServerInfo } from './ImmichServerInfo.js';

export const DevicePayload = (user: IUser) =>
  Yup.object<IDevicePayload>()
    .shape({
      deviceIdentifier: Yup.string().required('Device identifier is required!'),
      deviceName: Yup.string().required('Device name is required!'),
      albumId: Yup.string().required('Album ID is required!'),
      albumOrder: Yup.mixed<'asc' | 'desc'>()
        .oneOf(['asc', 'desc'])
        .required('Album order is required!'),
    })
    .concat(ImmichServerInfo(user));
