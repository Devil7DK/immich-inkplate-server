import './DeviceEditor.scss';

import {
  Avatar,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  ListItemAvatar,
  ListItemText,
  MenuItem,
  TextField,
} from '@mui/material';
import axios, { isCancel } from 'axios';
import { useFormik } from 'formik';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import {
  DevicePayload,
  type IDevice,
  type IDevicePayload,
  type IDropdownItemWithIcon,
  type IObjectResponse,
} from '../../../../common';
import TimeZones from '../../../assets/timezones.json'; // Taken from https://www.iana.org/time-zones
import { useAuth } from '../../Authentication';

interface IProps {
  item?: IDevice;
  open: boolean;
  onChange?: (item: IDevice) => void;
  onClose?: () => void;
}

const getInitialValues = (item?: IDevice): IDevicePayload => {
  return {
    deviceName: item?.deviceName || '',
    deviceIdentifier: item?.deviceIdentifier || '',
    deviceSleepTimeout: item?.deviceSleepTimeout,
    timezone: item?.timezone || 'Etc/UTC',
    deepSleepStartTime: item?.deepSleepStartTime || '',
    deepSleepEndTime: item?.deepSleepEndTime || '',
    albumId: item?.albumId || '',
    albumOrder: item?.albumOrder || 'asc',
    immichApiKey: item?.immichApiKey || '',
    immichServerUrl: item?.immichServerUrl || '',
  };
};

export const DeviceEditor: React.FC<IProps> = ({
  open,
  item: existingItem,
  onChange,
  onClose,
}) => {
  const { user } = useAuth();

  const [loadingAlbums, setLoadingAlbums] = useState(false);
  const [albums, setAlbums] = useState<IDropdownItemWithIcon[]>([]);

  const formId = useMemo(
    () => `deviceEditorForm-${existingItem ? existingItem.id : 'new'}`,
    [existingItem],
  );

  const {
    errors,
    touched,
    values,
    isSubmitting,
    isValid,
    resetForm,
    setValues,
    handleBlur,
    handleChange,
    handleSubmit,
  } = useFormik<IDevicePayload>({
    initialValues: getInitialValues(existingItem),
    validationSchema: DevicePayload,
    onSubmit: async (values) => {
      try {
        const response = await axios.request<IObjectResponse<IDevice>>({
          url: existingItem
            ? `/api/devices/${existingItem.id}`
            : '/api/devices',
          data: values,
          method: existingItem ? 'PUT' : 'POST',
        });

        toast.success('Device added successfully!');

        if (typeof onClose === 'function') {
          onClose();
        }

        if (onChange) {
          onChange(response.data.data);
        }
      } catch (error) {
        console.error('Failed to add device:', error);
        toast.error('Failed to add device. Please try again.');
      }
    },
  });

  useEffect(() => {
    resetForm({ values: getInitialValues(existingItem) });
  }, [existingItem, resetForm]);

  useEffect(() => {
    if (!values.immichServerUrl || !values.immichApiKey) {
      return;
    }

    const abortController = new AbortController();

    setLoadingAlbums(true);
    axios
      .get<{ data: IDropdownItemWithIcon[] }>('/api/immich/albums', {
        params: new URLSearchParams({
          immichServerUrl: values.immichServerUrl || '',
          immichApiKey: values.immichApiKey || '',
        }),
        signal: abortController.signal,
      })
      .then((response) => {
        setAlbums(response.data.data);
        setValues((prevValues) => {
          if (!response.data.data.find((a) => a.value === prevValues.albumId)) {
            return {
              ...prevValues,
              albumId: '',
            };
          }

          return prevValues;
        });

        setLoadingAlbums(false);
      })
      .catch((error) => {
        if (!isCancel(error)) {
          console.error('Failed to fetch albums:', error);
          setLoadingAlbums(false);
        }
      });

    return () => {
      abortController.abort();
    };
  }, [values.immichApiKey, values.immichServerUrl, user, setValues]);

  return (
    <>
      <Dialog
        className='device-editor-dialog'
        open={open}
        onTransitionEnd={() => {
          if (!open) {
            resetForm({ values: getInitialValues(existingItem) });
          }
        }}
      >
        <DialogTitle>{existingItem ? 'Edit' : 'Add'} Device</DialogTitle>
        <DialogContent>
          <form id={formId} onSubmit={handleSubmit}>
            <TextField
              name='deviceName'
              label='Device Name'
              fullWidth
              margin='normal'
              value={values.deviceName}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.deviceName && Boolean(errors.deviceName)}
              helperText={touched.deviceName && errors.deviceName}
            />
            <TextField
              name='deviceIdentifier'
              label='Device Identifier'
              fullWidth
              margin='normal'
              value={values.deviceIdentifier}
              onChange={handleChange}
              onBlur={handleBlur}
              error={
                touched.deviceIdentifier && Boolean(errors.deviceIdentifier)
              }
              helperText={touched.deviceIdentifier && errors.deviceIdentifier}
            />
            <TextField
              name='deviceSleepTimeout'
              label='Device Sleep Timeout (Seconds)'
              type='number'
              margin='normal'
              fullWidth
              value={
                values.deviceSleepTimeout !== undefined
                  ? values.deviceSleepTimeout
                  : ''
              }
              onChange={handleChange}
              onBlur={handleBlur}
              error={
                touched.deviceSleepTimeout && Boolean(errors.deviceSleepTimeout)
              }
              helperText={
                touched.deviceSleepTimeout && errors.deviceSleepTimeout
              }
            />
            <TextField
              name='timezone'
              label='Timezone'
              fullWidth
              margin='normal'
              value={values.timezone}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.timezone && Boolean(errors.timezone)}
              helperText={touched.timezone && errors.timezone}
              select
            >
              {TimeZones.map((tz) => (
                <MenuItem key={tz} value={tz}>
                  {tz}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              name='deepSleepStartTime'
              label='Deep Sleep Start Time (HH:mm)'
              fullWidth
              margin='normal'
              value={values.deepSleepStartTime || ''}
              onChange={handleChange}
              onBlur={handleBlur}
              error={
                touched.deepSleepStartTime && Boolean(errors.deepSleepStartTime)
              }
              helperText={
                touched.deepSleepStartTime && errors.deepSleepStartTime
              }
            />
            <TextField
              name='deepSleepEndTime'
              label='Deep Sleep End Time (HH:mm)'
              fullWidth
              margin='normal'
              value={values.deepSleepEndTime || ''}
              disabled={!values.deepSleepStartTime}
              onChange={handleChange}
              onBlur={handleBlur}
              error={
                touched.deepSleepEndTime && Boolean(errors.deepSleepEndTime)
              }
              helperText={touched.deepSleepEndTime && errors.deepSleepEndTime}
            />
            <TextField
              name='immichServerUrl'
              label='Immich Server URL'
              fullWidth
              margin='normal'
              value={values.immichServerUrl}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.immichServerUrl && Boolean(errors.immichServerUrl)}
              helperText={touched.immichServerUrl && errors.immichServerUrl}
            />
            <TextField
              name='immichApiKey'
              label='Immich API Key'
              fullWidth
              margin='normal'
              value={values.immichApiKey}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.immichApiKey && Boolean(errors.immichApiKey)}
              helperText={touched.immichApiKey && errors.immichApiKey}
            />
            <TextField
              name='albumId'
              label='Album'
              fullWidth
              margin='normal'
              value={values.albumId}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder={albums.length ? 'Select Album' : 'No albums!'}
              disabled={loadingAlbums}
              error={touched.albumId && Boolean(errors.albumId)}
              helperText={touched.albumId && errors.albumId}
              variant='outlined'
              select
            >
              {albums.map((album) => (
                <MenuItem key={album.value} value={album.value}>
                  <ListItemAvatar>
                    <Avatar src={album.icon} variant='square' />
                  </ListItemAvatar>
                  <ListItemText>{album.label}</ListItemText>
                </MenuItem>
              ))}
            </TextField>
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type='submit'
            form={formId}
            variant='contained'
            disabled={isSubmitting || !isValid || !values.albumId}
          >
            {existingItem ? 'Save' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
