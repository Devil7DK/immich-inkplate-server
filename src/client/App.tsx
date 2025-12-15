import './App.scss';

import { Button, createTheme, CssBaseline, ThemeProvider } from '@mui/material';
import React from 'react';

const theme = createTheme({
  palette: {
    mode: 'dark',
  },
});

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Button>Click Me</Button>
    </ThemeProvider>
  );
};

export default App;
