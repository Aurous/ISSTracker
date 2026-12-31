import { Box, Button, Container, Typography } from '@mui/material';
import { Link } from 'react-router';
import blackHole from '../assets/black_hole.webp';

export default function NotFound() {
  return (
    <Container
      component="main"
      sx={{
        minHeight: '85vh',
        display: 'grid',
        placeItems: 'center',
        background: `url(${blackHole}) center / contain no-repeat`,
      }}
    >
      <Box sx={{ p: 4, textAlign: 'center', borderRadius: 4, bgcolor: 'rgba(0, 0, 0, 0.7)' }}>
        <Typography variant="h4" component="h1">
          Page not found
        </Typography>
        <Button component={Link} to="/" sx={{ mt: 2 }}>
          Back to the start
        </Button>
      </Box>
    </Container>
  );
}
