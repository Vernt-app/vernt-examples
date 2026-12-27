export async function walletCoverage(address, client) {
  const { network, status, observedAt, coverage } = await client.getWalletActivity(address, { network: 'mainnet' });
  return { network, status, observedAt, operationsChecked: coverage.operationsChecked };
}

export async function readWallet(address, client) {
  const summary = await walletCoverage(address, client);
  const { entries, observedAt } = await client.getTransactions(address, { network: 'mainnet' });
  return { ...summary, transactionsObservedAt: observedAt, returnedTransactions: entries.length };
}
