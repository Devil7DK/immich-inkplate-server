import './Home.scss';

import axios, { isCancel } from 'axios';
import { useEffect, useState } from 'react';

import { type IArrayResponse, type IDevice } from '../../../common';
import { ImageGrid, LoadingOverlay } from '../../components';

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
      {loading ? <LoadingOverlay /> : <ImageGrid />}
    </div>
  );
};
