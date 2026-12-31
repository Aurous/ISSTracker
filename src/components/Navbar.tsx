import { AppBar, Button, Toolbar } from '@mui/material';
import { NavLink } from 'react-router';

const links = [
  { to: '/', label: 'Welcome' },
  { to: '/iss', label: 'Tracker' },
  { to: '/people', label: 'People in Space' },
];

export default function Navbar() {
  return (
    <AppBar position="static" color="default" component="header">
      <Toolbar variant="dense" component="nav" aria-label="Main" sx={{ gap: 1 }}>
        {links.map(({ to, label }) => (
          <Button
            key={to}
            component={NavLink}
            to={to}
            color="inherit"
            sx={{ textTransform: 'none', '&.active': { bgcolor: 'action.selected' } }}
          >
            {label}
          </Button>
        ))}
      </Toolbar>
    </AppBar>
  );
}
