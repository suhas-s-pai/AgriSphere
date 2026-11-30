import store from '../server/src/db/marketplaceStore.js';

const res = store.discoverBuyers({
  crop: 'Tomato',
  quantity: 100,
  unit: 'kg',
  userLat: 15.8595,
  userLng: 74.5075,
});

console.log('Total matches found:', res.totalMatches);
console.log('Recommendation:', res.recommendation);
console.log('\nTop Buyers Evaluated:');
res.buyers.forEach((b, i) => {
  console.log(`${i + 1}. ${b.name}`);
  console.log(`   Offered Price: ₹${b.offered_price_per_kg}/kg | Distance: ${b.distanceKm} km`);
  console.log(`   Gross Revenue: ₹${b.financials.grossRevenue} | Transport: ₹${b.financials.expensesBreakdown.transportCost} | Total Expenses: ₹${b.financials.totalEstimatedExpenses}`);
  console.log(`   NET PROFIT: ₹${b.financials.netProfit} (Effective: ₹${b.financials.effectiveNetPricePerKg}/kg)`);
  console.log(`   Tags: ${b.isBestNetProfit ? '[BEST NET PROFIT] ' : ''}${b.isHighestPrice ? '[HIGHEST PRICE] ' : ''}${b.isClosest ? '[CLOSEST] ' : ''}`);
});
