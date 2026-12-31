import { Button, Container, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';

const sources = [
  {
    name: 'Where the ISS at?',
    href: 'https://wheretheiss.at/w/developer',
    use: 'live position, altitude and speed of the station',
  },
  {
    name: 'International Space Station APIs',
    href: 'https://github.com/corquaid/international-space-station-APIs',
    use: 'who is in space right now, with portraits from Wikimedia Commons',
  },
  {
    name: 'NASA Image and Video Library',
    href: 'https://images.nasa.gov/',
    use: 'more photos of each crew member',
  },
];

export default function Welcome() {
  return (
    <Container component="main" maxWidth="md" sx={{ py: 5 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        International Space Station Tracker
      </Typography>
      <Typography variant="h6" component="p" color="text.secondary">
        See where the ISS is right now and who is living in orbit.
      </Typography>
      <Stack direction="row" spacing={2} sx={{ my: 4 }}>
        <Button component={RouterLink} to="/iss" variant="contained">
          Track the ISS
        </Button>
        <Button component={RouterLink} to="/people" variant="outlined">
          Meet the crew
        </Button>
      </Stack>
      <Typography variant="h5" component="h2">
        Data sources
      </Typography>
      <ul>
        {sources.map(({ name, href, use }) => (
          <Typography component="li" key={href} sx={{ my: 1 }}>
            <Link href={href}>{name}</Link>: {use}
          </Typography>
        ))}
      </ul>
    </Container>
  );
}
