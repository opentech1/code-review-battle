export type Account = {
  id: number;
  name: string;
  lifetimeSpend: number;
};

const accounts: Account[] = [
  { id: 1, name: "Alice", lifetimeSpend: 1200 },
  { id: 2, name: "Brent", lifetimeSpend: 980 },
  { id: 3, name: "Chloe", lifetimeSpend: 1550 }
];

const leaderboard = [
  { id: 1, total: 44 },
  { id: 2, total: 88 },
  { id: 3, total: 63 }
];

export async function loadAccountById(id: number): Promise<Account | undefined> {
  return new Promise(resolve => {
    setTimeout(() => resolve(accounts.find(account => account.id === id)), 8);
  });
}

export function leaderboardSnapshot() {
  return leaderboard.map(entry => ({ ...entry }));
}
