import { Container, Grid, Typography } from '@mui/material';
import { fetchPeople } from '../api/people';
import PersonCard from '../components/PersonCard';
import { LoadError, Loading } from '../components/Status';
import { useFetch } from '../hooks/useFetch';

export default function People() {
  const { data: people, error, loading, retry } = useFetch(fetchPeople);

  return (
    <Container component="main" sx={{ py: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        People in space{people && ` (${people.length})`}
      </Typography>
      {loading && <Loading label="Loading the crew list…" />}
      {error && (
        <LoadError message="The crew list could not be loaded." error={error} onRetry={retry} />
      )}
      <Grid container spacing={3}>
        {people?.map((person) => (
          <Grid key={person.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <PersonCard person={person} />
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}
