import React from 'react';
import ReactDOM from 'react-dom/client';
import { ApolloProvider } from '@apollo/client';
import { ThemeProvider, CssBaseline, createTheme } from '@mui/material';
import { client } from './apolloClient.js';
import App from './App.jsx';
import './index.css';

const theme = createTheme({
  palette: {
    primary:    { main: '#5B5BD6', light: '#E8E8FF', dark: '#3D3DB8', contrastText: '#fff' },
    secondary:  { main: '#00A94F' },
    error:      { main: '#E31837' },
    success:    { main: '#16A34A' },
    background: { default: '#F5F5F7', paper: '#FFFFFF' },
    text:       { primary: '#111111', secondary: '#6B7280' },
    divider:    'rgba(0,0,0,0.06)',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    allVariants: { letterSpacing: '-0.01em' },
    h3: { fontWeight: 800, letterSpacing: '-0.03em' },
    h5: { fontWeight: 700, letterSpacing: '-0.02em' },
    h6: { fontWeight: 600, letterSpacing: '-0.01em' },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '-0.01em' },
  },
  components: {
    MuiCssBaseline: { styleOverrides: { body: { backgroundColor: '#F5F5F7' } } },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, boxShadow: 'none !important', transition: 'all 0.15s ease' },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#FAFAFA',
          fontSize: '0.9rem',
          transition: 'all 0.15s',
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(91,91,214,0.4)' },
          '&.Mui-focused': { backgroundColor: '#fff' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#5B5BD6', borderWidth: '1.5px' },
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0,0,0,0.1)' },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { fontSize: '0.85rem' } },
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </ApolloProvider>
  </React.StrictMode>
);
