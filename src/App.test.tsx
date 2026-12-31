import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { mockFetch } from './test/mockFetch';

const position = { latitude: 45, longitude: -90, altitude: 420.4, velocity: 27572, timestamp: 1798758112 };

const jane = {
  id: 1,
  name: 'Jane Doe',
  agency: 'NASA',
  position: 'Commander',
  spacecraft: 'Crew-99 Dragon',
  launched: 1798758112,
  iss: true,
  url: 'https://en.wikipedia.org/wiki/Jane_Doe',
  image: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Jane.jpg',
};

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

afterEach(() => {
  vi.useRealTimers();
});

describe('tracker page', () => {
  it('shows a loading state, then places the ISS on the map', async () => {
    mockFetch(() => ({ body: position }));
    renderAt('/iss');

    expect(screen.getByRole('status')).toHaveTextContent('Locating the ISS');
    expect(await screen.findByAltText('ISS')).toHaveStyle({ left: '25%', top: '25%' });
    expect(screen.getByText('45.00°')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows an error and recovers on retry', async () => {
    let status = 503;
    mockFetch(() => ({ status, body: position }));
    renderAt('/iss');

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
    expect(screen.queryByAltText('ISS')).not.toBeInTheDocument();

    status = 200;
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByAltText('ISS')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('polls, keeps the last position when a refresh fails, and stops on unmount', async () => {
    vi.useFakeTimers();
    let status = 200;
    const fetch = mockFetch(() => ({ status, body: position }));
    const { unmount } = renderAt('/iss');
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByAltText('ISS')).toBeInTheDocument();

    status = 500;
    await act(() => vi.advanceTimersByTimeAsync(5_000));
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('alert')).toHaveTextContent('last known position');
    expect(screen.getByAltText('ISS')).toBeInTheDocument();

    unmount();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('background tabs', () => {
  it('loads once while hidden, then refreshes when the tab becomes visible', async () => {
    vi.useFakeTimers();
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const fetch = mockFetch(() => ({ body: position }));
    renderAt('/iss');
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(screen.getByAltText('ISS')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);

    hidden.mockReturnValue(false);
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('people page', () => {
  const nasaPhoto = 'https://nasa.test/1~medium.jpg';
  const nasaResult = {
    collection: { items: [{ data: [{ title: 'Jane Doe' }], links: [{ href: nasaPhoto }] }] },
  };

  it('lists the crew and steps through their photos', async () => {
    mockFetch((url) => ({
      body: url.includes('nasa.gov') ? nasaResult : { people: [jane] },
    }));
    renderAt('/people');

    expect(await screen.findByRole('heading', { name: 'People in space (1)' })).toBeInTheDocument();
    expect(screen.getByText('International Space Station')).toBeInTheDocument();

    const next = await screen.findByRole('button', { name: 'Next photo of Jane Doe' });
    await userEvent.click(next);
    expect(screen.getByAltText('Jane Doe')).toHaveAttribute('src', nasaPhoto);
    await userEvent.click(next);
    expect(screen.getByText('1/2')).toBeInTheDocument();
  });

  it('still shows the portrait when the NASA search fails, falling back to the original', async () => {
    mockFetch((url) =>
      url.includes('nasa.gov') ? { status: 500 } : { body: { people: [jane] } },
    );
    renderAt('/people');

    const photo = await screen.findByAltText('Jane Doe');
    expect(photo).toHaveAttribute('src', expect.stringContaining('500px-Jane.jpg'));
    fireEvent.error(photo);
    expect(screen.getByAltText('Jane Doe')).toHaveAttribute('src', jane.image);
    fireEvent.error(screen.getByAltText('Jane Doe'));
    expect(screen.getByTitle('No photo available')).toBeInTheDocument();
  });

  it('shows an error when the crew list fails', async () => {
    mockFetch(() => ({ status: 500 }));
    renderAt('/people');
    expect(await screen.findByRole('alert')).toHaveTextContent('crew list could not be loaded');
  });
});

describe('routing', () => {
  it('redirects the original /uis path to the people page', async () => {
    mockFetch(() => ({ body: { people: [] } }));
    renderAt('/uis');
    expect(await screen.findByRole('heading', { name: 'People in space (0)' })).toBeInTheDocument();
  });

  it('shows a not-found page for unknown paths', () => {
    renderAt('/nope');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
