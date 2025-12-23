import './DevicesDropdown.scss';

import { Divider, ListItemText, MenuItem, Select } from '@mui/material';
import { type FC, useCallback, useEffect, useMemo, useState } from 'react';

import { DeviceEditor } from '../Editor/DeviceEditor';
import { useDevices } from '../Provider';

export const DevicesDropdown: FC = () => {
  const { loading, devices, refreshDevices } = useDevices();

  const [open, setOpen] = useState(false);

  const onOpen = useCallback(() => {
    setOpen(true);
  }, []);

  const onClose = useCallback(() => {
    setOpen(false);
  }, []);

  const labelMap = useMemo(
    () =>
      devices.reduce<Record<string, string>>(
        (map, device) => ((map[device.id] = device.deviceName), map),
        {},
      ),
    [devices],
  );

  useEffect(() => {
    refreshDevices().catch((error) => {
      console.error('Failed to refresh devices:', error);
    });
  }, [refreshDevices]);

  return devices.length ? (
    <Select
      variant='outlined'
      disabled={loading}
      style={{ minWidth: 200 }}
      renderValue={(value: string) =>
        labelMap[value] || (devices.length ? 'Select Device' : 'No Devices')
      }
      className='devices-dropdown'
      MenuProps={{
        className: 'devices-dropdown',
      }}
      autoWidth={false}
      open={open}
      onOpen={onOpen}
      onClose={onClose}
      displayEmpty
    >
      {devices.map((device) => (
        <MenuItem key={device.id} value={device.id}>
          <ListItemText title={device.deviceName}>
            {device.deviceName}
          </ListItemText>
          <DeviceEditor triggerType='list-item-button' item={device} />
        </MenuItem>
      ))}
      <Divider />
      <DeviceEditor triggerType='menu' onClose={onClose} />
    </Select>
  ) : (
    <DeviceEditor />
  );
};
