import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';

import type { IDevice } from '../../common';

dayjs.extend(utc);
dayjs.extend(timezone);

export function calculateTimeout(device: IDevice): number {
  let timeout = device.deviceSleepTimeout ?? 0;

  if (device.deepSleepStartTime && device.deepSleepEndTime) {
    const now = dayjs().tz(device.timezone);
    const startTimeParts = device.deepSleepStartTime.split(':');
    const endTimeParts = device.deepSleepEndTime.split(':');
    const startTime = now
      .hour(parseInt(startTimeParts[0]))
      .minute(parseInt(startTimeParts[1]))
      .second(0);

    let endTime = now
      .hour(parseInt(endTimeParts[0]))
      .minute(parseInt(endTimeParts[1]))
      .second(0);

    if (endTime.isBefore(startTime)) {
      endTime = endTime.add(1, 'day');
    }

    const nextWakeTime = now.clone().add(timeout, 'seconds');

    if (nextWakeTime.isAfter(startTime) && nextWakeTime.isBefore(endTime)) {
      timeout = endTime.diff(now, 'seconds');
    }
  }

  return timeout;
}
