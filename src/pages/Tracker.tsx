import { Box, Container, Typography } from '@mui/material';
import { fetchIssPosition, toMapPercent, type IssPosition } from '../api/iss';
import astronaut from '../assets/astronaut.webp';
import worldMap from '../assets/world_map.webp';
import { LoadError, Loading } from '../components/Status';
import { useFetch } from '../hooks/useFetch';

// The API allows 350 requests per 5 minutes; this uses 60.
const REFRESH_MS = 5_000;

const round = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

function Readout({ position }: { position: IssPosition }) {
  const stats = [
    ['Latitude', `${position.latitude.toFixed(2)}°`],
    ['Longitude', `${position.longitude.toFixed(2)}°`],
    ['Altitude', `${round.format(position.altitude)} km`],
    ['Speed', `${round.format(position.velocity)} km/h`],
    ['Updated', new Date(position.timestamp * 1000).toLocaleTimeString()],
  ];
  return (
    <Box component="dl" sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 5, rowGap: 1, my: 2 }}>
      {stats.map(([label, value]) => (
        <div key={label}>
          <Typography component="dt" variant="body2" color="text.secondary">
            {label}
          </Typography>
          <Typography component="dd" sx={{ m: 0, fontVariantNumeric: 'tabular-nums' }}>
            {value}
          </Typography>
        </div>
      ))}
    </Box>
  );
}

export default function Tracker() {
  const { data: position, error, loading, retry } = useFetch(fetchIssPosition, REFRESH_MS);
  const marker = position && toMapPercent(position);

  return (
    <Container component="main" sx={{ py: 3 }}>
      <Typography variant="h4" component="h1">
        Where is the ISS?
      </Typography>
      {loading && <Loading label="Locating the ISS…" />}
      {error && (
        <LoadError
          severity={position ? 'warning' : 'error'}
          message={
            position
              ? 'Live updates are interrupted. Showing the last known position.'
              : 'The ISS position could not be loaded.'
          }
          error={error}
          onRetry={retry}
        />
      )}
      {position && <Readout position={position} />}
      <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: 1 }}>
        <Box
          component="img"
          src={worldMap}
          alt="World map"
          sx={{ display: 'block', width: '100%', aspectRatio: '2 / 1' }}
        />
        {marker && (
          <Box
            component="img"
            src={astronaut}
            alt="ISS"
            style={{ left: `${marker.left}%`, top: `${marker.top}%` }}
            sx={{
              position: 'absolute',
              width: 'clamp(28px, 4.5%, 56px)',
              transform: 'translate(-50%, -50%)',
              bgcolor: 'common.white',
              borderRadius: '50%',
            }}
          />
        )}
      </Box>
    </Container>
  );
}
