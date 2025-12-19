import './Login.scss';

import { LoginOutlined } from '@mui/icons-material';
import { Button, Card, TextField, Typography } from '@mui/material';
import axios, { AxiosError } from 'axios';
import { useFormik } from 'formik';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { type ILoginPayload, LoginPayload } from '../../../common';

export const Login: React.FC = () => {
  const navigate = useNavigate();

  const {
    errors,
    values,
    touched,
    handleBlur,
    handleChange,
    handleSubmit,
    isValid,
    isSubmitting,
  } = useFormik<ILoginPayload>({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: LoginPayload,
    onSubmit: async (values) => {
      try {
        await axios.post('/api/auth/login', values);

        toast('Login successful!', { type: 'success' });

        navigate('/');
      } catch (error) {
        console.error('Login failed:', error);
        toast(
          (error instanceof AxiosError && error.response?.data?.message) ||
            'Login failed',
          {
            type: 'error',
          },
        );
      }
    },
  });

  return (
    <div className='page-container login'>
      <Card className='login-card'>
        <Typography variant='h4'>Login</Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            label='Email'
            name='email'
            type='email'
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={Boolean(errors.email && touched.email)}
            helperText={(touched.email && errors.email) || ' '}
            disabled={isSubmitting}
            fullWidth
            variant='outlined'
          />
          <TextField
            label='Password'
            name='password'
            type='password'
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={Boolean(errors.password && touched.password)}
            helperText={(touched.password && errors.password) || ' '}
            disabled={isSubmitting}
            fullWidth
            variant='outlined'
          />

          <Button
            type='submit'
            variant='contained'
            color='primary'
            startIcon={<LoginOutlined />}
            disabled={!isValid || !values.email || isSubmitting}
            loading={isSubmitting}
          >
            Login
          </Button>
        </form>
      </Card>
    </div>
  );
};
