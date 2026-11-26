import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: { main: '#1f3a34' },
    secondary: { main: '#b4532a' },
    background: { default: '#f3efe6', paper: '#fffdf8' },
    text: { primary: '#1c1915', secondary: '#5c564c' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Avenir Next", "Segoe UI", sans-serif',
    h4: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
});
