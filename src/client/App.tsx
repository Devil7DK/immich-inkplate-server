import './App.scss';

import { createTheme, CssBaseline, ThemeProvider } from '@mui/material';
import React from 'react';
import { ToastContainer } from 'react-toastify';

import { AuthProvider, DevicesProvider, SocketProvider } from './components';
import { Pages } from './pages';

const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'dark',
  },
});

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <AuthProvider>
        <SocketProvider>
          <DevicesProvider>
            <CssBaseline />

            <Pages />

            <ToastContainer />
          </DevicesProvider>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
