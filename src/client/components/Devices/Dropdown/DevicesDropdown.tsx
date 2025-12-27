import './DevicesDropdown.scss';

import { Add, Edit } from '@mui/icons-material';
import {
  Button,
  Divider,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
} from '@mui/material';
import {
  type FC,
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { type IDevice } from '../../../../common';
import { DeviceEditor } from '../Editor/DeviceEditor';
import { useDevices } from '../Provider';

export const DevicesDropdown: FC = () => {
  const {
    loading,
    selectedDeviceId,
    devices,
    refreshDevices,
    setSelectedDeviceId,
  } = useDevices();

  const [deviceEditorOpen, setDeviceEditorOpen] = useState(false);
  const [deviceEditorItem, setDeviceEditorItem] = useState<IDevice>();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const onDropdownOpen = useCallback(() => {
    setDropdownOpen(true);
  }, []);

  const onDropdownClose = useCallback(() => {
    setDropdownOpen(false);
  }, []);

  const onDeviceEditorOpen = useCallback((e?: MouseEvent<HTMLElement>) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    setDeviceEditorOpen(true);
  }, []);

  const onDeviceEditorClose = useCallback(() => {
    setDeviceEditorOpen(false);
    setDeviceEditorItem(undefined);
    setDropdownOpen(false);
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

  return (
    <>
      {devices.length ? (
        <Select
          variant='outlined'
          disabled={loading}
          style={{ minWidth: 200 }}
          value={selectedDeviceId || ''}
          renderValue={(value: string) =>
            labelMap[value] || (devices.length ? 'Select Device' : 'No Devices')
          }
          className='devices-dropdown'
          MenuProps={{
            className: 'devices-dropdown',
          }}
          autoWidth={false}
          open={dropdownOpen}
          onOpen={onDropdownOpen}
          onClose={onDropdownClose}
          onChange={(e) => {
            if (e.target.value) {
              setSelectedDeviceId(e.target.value);
            }
          }}
          displayEmpty
        >
          {devices.map((device) => (
            <MenuItem key={device.id} value={device.id}>
              <ListItemText title={device.deviceName}>
                {device.deviceName}
              </ListItemText>
              <ListItemButton
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();

                  setDeviceEditorItem(device);
                  onDeviceEditorOpen();
                }}
              >
                <Edit />
              </ListItemButton>
            </MenuItem>
          ))}
          <Divider />

          <MenuItem
            style={{ alignItems: 'center', justifyContent: 'center' }}
            onClick={onDeviceEditorOpen}
          >
            <ListItemIcon>
              <Add />
            </ListItemIcon>
            Add Device
          </MenuItem>
        </Select>
      ) : (
        <Button startIcon={<Add />} onClick={onDeviceEditorOpen}>
          Add Device
        </Button>
      )}

      <DeviceEditor
        open={deviceEditorOpen}
        item={deviceEditorItem}
        onClose={onDeviceEditorClose}
      />
    </>
  );
};
