import { Delete } from '@mui/icons-material';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
} from '@mui/material';
import axios from 'axios';
import { type MouseEventHandler, useCallback, useState } from 'react';

import { LoadingOverlay } from '../../../LoadingOverlay/LoadingOverlay';
import { useDevices } from '../../Provider';

export const ClearLogs: React.FC = () => {
  const { selectedDeviceId } = useDevices();

  const [deleting, setDeleting] = useState(false);
  const [open, setOpen] = useState(false);

  const onOpen = useCallback<MouseEventHandler<HTMLButtonElement>>((e) => {
    e.stopPropagation();

    setOpen(true);
  }, []);

  const onClose = useCallback(() => {
    setOpen(false);
  }, []);

  const onClear = useCallback(async () => {
    setDeleting(true);
    try {
      await axios.delete(`/api/devices/${selectedDeviceId}/logs`);
      setOpen(false);
    } catch (err) {
      console.error('Failed to clear device logs:', err);
      alert('Failed to clear device logs. See console for details.');
    } finally {
      setDeleting(false);
    }
  }, [selectedDeviceId]);

  return (
    <>
      <IconButton onClick={onOpen}>
        <Delete />
      </IconButton>

      <Dialog open={open} onClose={onClose}>
        <DialogTitle>Clear Device Logs</DialogTitle>
        <DialogContent>
          Are you sure you want to clear all device logs? This action cannot be
          undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button color='error' onClick={onClear} disabled={deleting}>
            Clear Logs
          </Button>
        </DialogActions>
      </Dialog>

      {deleting && (
        <LoadingOverlay backgroundStyle='semi-transparent' position='fixed' />
      )}
    </>
  );
};
