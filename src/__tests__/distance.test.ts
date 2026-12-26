import { distanceM } from '@/utils/distance';

test('same point is zero', () => expect(distanceM(1, 1, 1, 1)).toBe(0));
test('known nearby pair is about 100 m', () => {
  const distance = distanceM(8.4542, 124.6319, 8.4549, 124.6325);
  expect(distance).toBeGreaterThan(70);
  expect(distance).toBeLessThan(130);
});
test('200 m threshold', () => expect(distanceM(8.4542, 124.6319, 8.4549, 124.6325)).toBeLessThanOrEqual(200));
