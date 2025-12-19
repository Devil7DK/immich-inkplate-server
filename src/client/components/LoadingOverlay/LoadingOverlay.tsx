import { Box, CircularProgress, useTheme } from '@mui/material';

interface IProps {
  position?: 'fixed' | 'absolute';
  backgroundStyle?: 'opaque' | 'semi-transparent';
  backgroundColor?: string;
}
export const LoadingOverlay: React.FC<IProps> = ({
  position = 'absolute',
  backgroundStyle = 'opaque',
  backgroundColor,
}) => {
  const theme = useTheme();

  return (
    <Box
      className='loading-overlay'
      sx={{
        position: position,
        inset: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor:
          backgroundColor ||
          (backgroundStyle === 'opaque'
            ? theme.palette.background.default
            : `rgba(0, 0, 0, 0.5)`),
      }}
    >
      <CircularProgress />
    </Box>
  );
};
