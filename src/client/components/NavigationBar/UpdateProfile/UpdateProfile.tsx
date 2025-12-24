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
  UpdateUserPayload,
} from '../../../../common';
import { useAuth } from '../../Authentication/AuthContext';

interface IProps {
  open: boolean;
  onClose: () => void;
}

const getInitialValues = (): IUpdateUserPayload => ({
  password: '',
  confirmPassword: '',
});

export const UpdateProfile: React.FC<IProps> = ({ open, onClose }) => {
  const { setUser } = useAuth();

  const {
    errors,
    values,
    touched,
    handleBlur,
    handleChange,
    handleSubmit,
    resetForm,
  } = useFormik<IUpdateUserPayload>({
    initialValues: getInitialValues(),
    validationSchema: UpdateUserPayload,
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
        values: getInitialValues(),
      });
    }
  }, [open, resetForm]);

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
            name='password'
            label='New Password'
            type='password'
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.password && Boolean(errors.password)}
            helperText={(touched.password && errors.password) || ' '}
            fullWidth
          />
          <TextField
            name='confirmPassword'
            label='Confirm New Password'
            type='password'
            value={values.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.confirmPassword && Boolean(errors.confirmPassword)}
            helperText={
              (touched.confirmPassword && errors.confirmPassword) || ' '
            }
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
