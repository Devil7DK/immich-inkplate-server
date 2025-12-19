import './App.scss';

import { createTheme, CssBaseline, ThemeProvider } from '@mui/material';
import React from 'react';
import { ToastContainer } from 'react-toastify';

import { AuthProvider } from './components';
import { Pages } from './pages';

const theme = createTheme({
  palette: {
    mode: 'dark',
  },
});

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <AuthProvider>
        <CssBaseline />

        <Pages />

        <ToastContainer />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
