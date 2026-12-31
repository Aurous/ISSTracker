import { describe, expect, it } from 'vitest';
import { toMapPercent } from './iss';

describe('toMapPercent', () => {
  it.each([
    ['the centre', 0, 0, 50, 50],
    ['the north-west corner', 90, -180, 0, 0],
    ['the south-east corner', -90, 180, 100, 100],
    ['a point in the south-west', -45, -90, 25, 75],
  ])('places %s', (_name, latitude, longitude, left, top) => {
    expect(toMapPercent({ latitude, longitude })).toEqual({ left, top });
  });
});
