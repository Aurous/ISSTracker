import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { Navigate, Route, Routes } from 'react-router';
import Navbar from './components/Navbar';
import NotFound from './pages/NotFound';
import People from './pages/People';
import Tracker from './pages/Tracker';
import Welcome from './pages/Welcome';

const theme = createTheme({
  palette: { mode: 'dark' },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
  },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Navbar />
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/iss" element={<Tracker />} />
        <Route path="/people" element={<People />} />
        {/* The original app used /uis for this page. */}
        <Route path="/uis" element={<Navigate to="/people" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ThemeProvider>
  );
}
