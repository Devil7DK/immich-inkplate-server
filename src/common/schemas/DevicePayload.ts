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
    timezone: Yup.string().required('Timezone is required!'),
    deepSleepStartTime: Yup.string()
      .matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
        message:
          'Deep sleep start time must be in HH:mm format (24-hour clock)',
        excludeEmptyString: true,
      })
      .nullable(),
    deepSleepEndTime: Yup.string()
      .matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
        message: 'Deep sleep end time must be in HH:mm format (24-hour clock)',
        excludeEmptyString: true,
      })
      .when('deepSleepStartTime', ([deepSleepStartTime], schema) =>
        deepSleepStartTime
          ? schema.required(
              'Deep sleep end time is required when start time is set!',
            )
          : schema.nullable(),
      ),
  })
  .concat(ImmichServerInfo);
