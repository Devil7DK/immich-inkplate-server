import './UpdateProfile.scss';

import { Save } from '@mui/icons-material';
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import axios, { isAxiosError } from 'axios';
import { useFormik } from 'formik';
import { useEffect } from 'react';
import { toast } from 'react-toastify';

import {
  type IObjectResponse,
  type IUpdateUserPayload,
  type IUser,
} from '../../../../common';
import { useAuth } from '../../Authentication/AuthContext';

interface IProps {
  open: boolean;
  onClose: () => void;
}

const getInitialValues = (user: IUser | null): IUpdateUserPayload => ({
  immichServerUrl: user?.immichServerUrl || '',
  immichApiKey: user?.immichApiKey || '',
});

export const UpdateProfile: React.FC<IProps> = ({ open, onClose }) => {
  const { user, setUser } = useAuth();

  const {
    errors,
    values,
    touched,
    handleBlur,
    handleChange,
    handleSubmit,
    resetForm,
  } = useFormik<IUpdateUserPayload>({
    initialValues: getInitialValues(user),
    onSubmit: async (values) => {
      try {
        const response = await axios.put<IObjectResponse<IUser>>(
          '/api/user',
          values,
        );

        setUser(response.data.data);

        toast.success(response.data.message || 'Profile updated successfully');

        onClose();
      } catch (error) {
        console.error('Failed to update profile:', error);
        toast.error(
          (isAxiosError(error) && error.response?.data?.message) ||
            'Failed to update profile',
        );
      }
    },
  });

  useEffect(() => {
    if (!open) {
      resetForm({
        values: getInitialValues(user),
      });
    }
  }, [open, user, resetForm]);

  return (
    <Dialog
      className='update-profile'
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='sm'
    >
      <DialogTitle>Update Profile</DialogTitle>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <TextField
            name='immichServerUrl'
            label='Immich Server URL'
            value={values.immichServerUrl}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.immichServerUrl && Boolean(errors.immichServerUrl)}
            helperText={
              (touched.immichServerUrl && errors.immichServerUrl) || ' '
            }
            fullWidth
          />
          <TextField
            name='immichApiKey'
            label='Immich API Key'
            value={values.immichApiKey}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.immichApiKey && Boolean(errors.immichApiKey)}
            helperText={(touched.immichApiKey && errors.immichApiKey) || ' '}
            fullWidth
          />
          <div className='actions-container'>
            <Button startIcon={<Save />} type='submit' variant='contained'>
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
