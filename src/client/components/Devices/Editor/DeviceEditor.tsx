import './DeviceEditor.scss';

import { Add, Edit } from '@mui/icons-material';
import {
  Avatar,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  ListItemAvatar,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  TextField,
} from '@mui/material';
import axios, { isCancel } from 'axios';
import { useFormik } from 'formik';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import {
  DevicePayload,
  type IDevice,
  type IDevicePayload,
  type IDropdownItemWithIcon,
  type IObjectResponse,
} from '../../../../common';
import { useAuth } from '../../Authentication';

interface IProps {
  triggerType?: 'button' | 'icon' | 'menu' | 'list-item-button';
  item?: IDevice;
  onChange?: (item: IDevice) => void;
  onClose?: () => void;
}

const getInitialValues = (item?: IDevice): IDevicePayload => {
  return {
    deviceName: item?.deviceName || '',
    deviceIdentifier: item?.deviceIdentifier || '',
    albumId: item?.albumId || '',
    albumOrder: item?.albumOrder || 'asc',
    immichApiKey: item?.immichApiKey || '',
    immichServerUrl: item?.immichServerUrl || '',
  };
};

export const DeviceEditor: React.FC<IProps> = ({
  triggerType,
  item: existingItem,
  onChange,
  onClose: onParentClose,
}) => {
  const { user } = useAuth();

  const [open, setOpen] = useState(false);

  const [loadingAlbums, setLoadingAlbums] = useState(false);
  const [albums, setAlbums] = useState<IDropdownItemWithIcon[]>([]);

  const formId = useMemo(
    () => `deviceEditorForm-${existingItem ? existingItem.id : 'new'}`,
    [existingItem],
  );
  const validationSchema = useMemo(() => DevicePayload(user!), [user]);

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
    validationSchema,
    onSubmit: async (values) => {
      try {
        const response = await axios.post<IObjectResponse<IDevice>>(
          '/api/devices',
          values,
        );

        toast.success('Device added successfully!');
        setOpen(false);

        if (onChange) {
          onChange(response.data.data);
        }
      } catch (error) {
        console.error('Failed to add device:', error);
        toast.error('Failed to add device. Please try again.');
      }
    },
  });

  const onOpen = useCallback(() => {
    setOpen(true);
  }, []);

  const onClose = useCallback(() => {
    setOpen(false);

    if (typeof onParentClose === 'function') {
      onParentClose();
    }
  }, [onParentClose]);

  useEffect(() => {
    if (
      (!values.immichServerUrl || !values.immichApiKey) &&
      (!user?.immichServerUrl || !user?.immichApiKey)
    ) {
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
      {triggerType === 'icon' ? (
        <IconButton
          title={existingItem ? 'Edit Device' : 'Add Device'}
          onClick={onOpen}
        />
      ) : triggerType === 'menu' ? (
        <MenuItem
          style={{ alignItems: 'center', justifyContent: 'center' }}
          onClick={onOpen}
        >
          <ListItemIcon>
            <Add />
          </ListItemIcon>
          {existingItem ? 'Edit' : 'Add'} Device
        </MenuItem>
      ) : triggerType === 'list-item-button' ? (
        <ListItemButton
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();

            onOpen();
          }}
        >
          <Edit />
        </ListItemButton>
      ) : (
        <Button startIcon={<Add />} onClick={onOpen}>
          {existingItem ? 'Edit' : 'Add'} Device
        </Button>
      )}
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
