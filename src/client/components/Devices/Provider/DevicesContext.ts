import { createContext, useContext } from 'react';

import type { IDevice } from '../../../../common';

export interface DevicesContextProps {
  selectedDeviceId: string | null;
  setSelectedDeviceId: (id: string | null) => void;
  loading: boolean;
  devices: IDevice[];
  refreshDevices: () => Promise<void>;
}

export const DevicesContext = createContext<DevicesContextProps>({
  selectedDeviceId: null,
  setSelectedDeviceId: () => {},
  loading: false,
  devices: [],
  refreshDevices: async () => {},
});

export const useDevices = () => useContext(DevicesContext);
