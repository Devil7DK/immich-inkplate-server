import axios, { isCancel } from 'axios';
import {
  type FC,
  type PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { IArrayResponse, IDevice } from '../../../../common';
import { usePersistedState } from '../../../utils';
import { useSocket } from '../../Socket';
import { DevicesContext, type DevicesContextProps } from './DevicesContext';

export const DevicesProvider: FC<PropsWithChildren<unknown>> = ({
  children,
}) => {
  const socket = useSocket();

  const [loading, setLoading] = useState(false);
  const [devices, setDevices] = useState<IDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = usePersistedState<
    string | null
  >('selectedDeviceId', null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const refreshDevices = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setLoading(true);
    try {
      abortControllerRef.current = new AbortController();

      const response = await axios.get<IArrayResponse<IDevice>>(
        '/api/devices',
        {
          signal: abortControllerRef.current.signal,
        },
      );

      setDevices(response.data.data);
      setLoading(false);
    } catch (error) {
      if (!isCancel(error)) {
        console.error('Failed to fetch devices:', error);
        setLoading(false);
      }
    }
  }, []);

  const contextValue = useMemo<DevicesContextProps>(
    () => ({
      selectedDeviceId,
      setSelectedDeviceId,
      loading,
      devices,
      refreshDevices,
    }),
    [selectedDeviceId, loading, devices, refreshDevices, setSelectedDeviceId],
  );

  useEffect(() => {
    socket.on('refresh-devices', refreshDevices);

    return () => {
      socket.off('refresh-devices', refreshDevices);
    };
  }, [socket, refreshDevices]);

  return (
    <DevicesContext.Provider value={contextValue}>
      {children}
    </DevicesContext.Provider>
  );
};
