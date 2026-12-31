import ArrowBackIosRoundedIcon from '@mui/icons-material/ArrowBackIosRounded';
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded';
import PersonIcon from '@mui/icons-material/Person';
import { Box, Card, CardActions, CardContent, IconButton, Link, Typography } from '@mui/material';
import { useCallback, useState } from 'react';
import { commonsThumbnail, describeLocation, fetchNasaPhotos, type Person } from '../api/people';
import { useFetch } from '../hooks/useFetch';

const launchDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

export default function PersonCard({ person }: { person: Person }) {
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState<string[]>([]);

  // NASA's photos are a bonus: if the search fails the portrait still shows.
  const fetchPhotos = useCallback(
    (signal: AbortSignal) => fetchNasaPhotos(person.name, signal),
    [person.name],
  );
  const { data: nasaPhotos = [] } = useFetch(fetchPhotos);

  // Commons has no 500px rendition of small originals, so fall back to the original.
  const thumbnail = commonsThumbnail(person.image);
  const portrait = broken.includes(thumbnail) ? person.image : thumbnail;
  const photos = [portrait, ...nasaPhotos].filter((url) => url && !broken.includes(url));
  const current = Math.min(index, Math.max(photos.length - 1, 0));
  const photo = photos[current];
  const step = (by: number) => setIndex((current + by + photos.length) % photos.length);

  return (
    <Card component="article" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ height: 320, display: 'grid', placeItems: 'center', bgcolor: 'common.black' }}>
        {photo ? (
          <Box
            component="img"
            src={photo}
            alt={person.name}
            loading="lazy"
            onError={() => setBroken((urls) => [...urls, photo])}
            sx={{ width: '100%', height: 320, objectFit: 'contain' }}
          />
        ) : (
          <PersonIcon titleAccess="No photo available" sx={{ fontSize: 120, opacity: 0.4 }} />
        )}
      </Box>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" component="h2">
          <Link href={person.url} color="inherit">
            {person.name}
          </Link>
        </Typography>
        <Typography color="text.secondary">
          {person.position}, {person.agency}
        </Typography>
        <Typography>{describeLocation(person)}</Typography>
        <Typography variant="body2" color="text.secondary">
          Launched {launchDate.format(person.launched * 1000)} on {person.spacecraft}
        </Typography>
      </CardContent>
      {photos.length > 1 && (
        <CardActions sx={{ justifyContent: 'space-between' }}>
          <IconButton aria-label={`Previous photo of ${person.name}`} onClick={() => step(-1)}>
            <ArrowBackIosRoundedIcon />
          </IconButton>
          <Typography>
            {current + 1}/{photos.length}
          </Typography>
          <IconButton aria-label={`Next photo of ${person.name}`} onClick={() => step(1)}>
            <ArrowForwardIosRoundedIcon />
          </IconButton>
        </CardActions>
      )}
    </Card>
  );
}
