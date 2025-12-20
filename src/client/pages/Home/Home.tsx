import './Home.scss';

import axios, { isCancel } from 'axios';
import { useEffect, useState } from 'react';

import { type IArrayResponse, type IDevice } from '../../../common';
import { DeviceEditor, LoadingOverlay } from '../../components';

export const Home: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<IDevice[]>([]);

  useEffect(() => {
    const abortController = new AbortController();

    axios
      .get<IArrayResponse<IDevice>>('/api/devices', {
        signal: abortController.signal,
      })
      .then((response) => {
        setDevices(response.data.data);
        setLoading(false);
      })
      .catch((error) => {
        if (!isCancel(error)) {
          console.error('Failed to fetch devices:', error);
          setLoading(false);
        }
      });

    return () => {
      abortController.abort();
    };
  }, []);

  return (
    <div className='page-container home'>
      {loading ? (
        <LoadingOverlay />
      ) : (
        <div className='devices-list'>
          {devices.length === 0 ? (
            <div className='no-data'>
              <div className='message'>No devices found!</div>
              <DeviceEditor />
            </div>
          ) : (
            devices.map((device) => (
              <div key={device.id}>
                <h3>{device.deviceName}</h3>
                <p>Identifier: {device.deviceIdentifier}</p>
                <p>
                  Registered At: {new Date(device.createdAt).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
