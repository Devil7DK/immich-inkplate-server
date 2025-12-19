import './Logout.scss';

import { CircularProgress, Typography } from '@mui/material';
import axios from 'axios';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const Logout: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get('/api/auth/logout')
      .catch((error) => {
        console.error('Logout failed:', error);
      })
      .finally(() => {
        navigate('/login');
      });
  }, [navigate]);

  return (
    <div className='page-container logout'>
      <CircularProgress size='5em' />
      <Typography variant='h4'>Logging out...</Typography>
    </div>
  );
};
