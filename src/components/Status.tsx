import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';

export function Loading({ label }: { label: string }) {
  return (
    <Box role="status" sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 4 }}>
      <CircularProgress size={28} aria-hidden />
      <Typography>{label}</Typography>
    </Box>
  );
}

interface LoadErrorProps {
  message: string;
  error: Error;
  onRetry: () => void;
  severity?: 'error' | 'warning';
}

export function LoadError({ message, error, onRetry, severity = 'error' }: LoadErrorProps) {
  return (
    <Alert
      severity={severity}
      sx={{ my: 2 }}
      action={
        <Button color="inherit" size="small" onClick={onRetry}>
          Retry
        </Button>
      }
    >
      {message} ({error.message})
    </Alert>
  );
}
