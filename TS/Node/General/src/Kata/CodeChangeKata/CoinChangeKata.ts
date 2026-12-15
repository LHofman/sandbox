const coinNames = [
  '2 Euro',
  '1 Euro',
  '50 Cent',
  '20 Cent',
  '10 Cent',
  '5 Cent',
  '2 Cent',
  '1 Cent',
] as const;

type CoinName = typeof coinNames[number];

type CoinsChange = Partial<Record<CoinName, number>>;

const coinValues: Record<CoinName, number> = {
  '2 Euro': 200,
  '1 Euro': 100,
  '50 Cent': 50,
  '20 Cent': 20,
  '10 Cent': 10,
  '5 Cent': 5,
  '2 Cent': 2,
  '1 Cent': 1,
}

export default function change(cents: number): CoinsChange {
  const coinsChange: CoinsChange = {};

  let rest = cents;
  coinNames.forEach((coinName) => {
    const {
      amountOfCoins,
      centsRest,
    } = countCoinsAndRestForValue(coinValues[coinName], rest);
    if (amountOfCoins) {
      coinsChange[coinName] = amountOfCoins;
    }
    rest = centsRest;
  });

  return coinsChange;
}

function countCoinsAndRestForValue(coinValue: number, cents: number):
  { amountOfCoins: number, centsRest: number } {
  return {
    amountOfCoins: Math.floor(cents / coinValue),
    centsRest: cents % coinValue,
  };
}
