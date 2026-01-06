import './DeviceInfo.scss';

import { Typography } from '@mui/material';
import axios, { isCancel } from 'axios';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';

import type { IDevice, IObjectResponse } from '../../../../common';
import { LoadingOverlay } from '../../LoadingOverlay/LoadingOverlay';
import { useDevices } from '../Provider';
import { BatteryChart } from './BatteryChart/BatteryChart';

export const DeviceInfo: React.FC = () => {
  const { selectedDeviceId } = useDevices();

  const [loading, setLoading] = useState(!!selectedDeviceId);
  const [device, setDevice] = useState<IDevice>();

  useEffect(() => {
    if (selectedDeviceId) {
      const abortController = new AbortController();

      setLoading(true);
      axios
        .get<IObjectResponse<IDevice>>(`/api/devices/${selectedDeviceId}`, {
          signal: abortController.signal,
        })
        .then((response) => {
          setDevice(response.data.data);
          setLoading(false);
        })
        .catch((error) => {
          if (!isCancel(error)) {
            console.error('Failed to fetch device info:', error);
            setLoading(false);
          }
        });

      return () => {
        abortController.abort();
      };
    }
  }, [selectedDeviceId]);

  return (
    <div className='device-info-chart-container'>
      {loading ? (
        <LoadingOverlay />
      ) : !device ? (
        <div className='no-data'>
          <Typography variant='h6'>No Device Selected</Typography>
        </div>
      ) : (
        <>
          <div className='device-info'>
            <Typography variant='h6'>{device.deviceName}</Typography>
          </div>
          <BatteryChart device={device} />
        </>
      )}
    </div>
  );
};
