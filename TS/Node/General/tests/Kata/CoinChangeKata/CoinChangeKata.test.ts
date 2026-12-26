import change from '../../../src/Kata/CoinChangeKata/CoinChangeKata';

it('expects no change for 0', () => {
  const result = change(0);
  expect(result).toEqual({});
});

it('expects hier vier euro for 4', () => {
  const result = change(400);
  expect(result).toEqual({
    '2 Euro': 2,
  });
});

it('expects hier twee euro for 2', () => {
  const result = change(200);
  expect(result).toEqual({
    '2 Euro': 1,
  });
});

it('expects hier nen euro for 1', () => {
  const result = change(100);
  expect(result).toEqual({
    '1 Euro': 1,
  });
});

it('expects hier nen euro for three fiddy', () => {
  const result = change(350);
  expect(result).toEqual({
    '2 Euro': 1,
    '1 Euro': 1,
    '50 Cent': 1,
  });
});
