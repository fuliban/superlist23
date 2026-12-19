import { HistoricModel } from './historic-model';
import { dayNumber, estimatePurchaseFrequencies } from './purchase-frequency';

const NOW = new Date(2026, 11, 19, 20, 0);

// A purchase `daysAgo` days before NOW, at the given hour (local time).
const at = (daysAgo: number, hour = 10) => new Date(2026, 11, 19 - daysAgo, hour, 0);
const bought = (code: string, daysAgo: number, hour = 10, productid: string | undefined = code.toLowerCase()): HistoricModel =>
  ({ productid: productid as string, productcode: code, userid: 'user-1', date: at(daysAgo, hour) });

describe('estimatePurchaseFrequencies', () => {
  it('gives the interval when the product is bought regularly', () => {
    const [milk] = estimatePurchaseFrequencies([0, 7, 14, 21].map(d => bought('LECHE01', d)), NOW);

    expect(milk.everyDays).toBeCloseTo(7, 6);
    expect(milk.purchaseDays).toBe(4);
    expect(milk.daysSinceLastPurchase).toBe(0);
  });

  it('weighs an interval 90 days old half as much as one ending today', () => {
    // Intervals: 10 days ending 90 days ago (weight 0.5) and 90 days ending today (weight 1).
    const [rice] = estimatePurchaseFrequencies([100, 90, 0].map(d => bought('ARROZ01', d)), NOW);

    expect(rice.everyDays).toBeCloseTo((0.5 * 10 + 1 * 90) / 1.5, 6);
  });

  it('follows a change of habit: closer to the recent interval than the plain average', () => {
    // Every 14 days for most of the year, every 7 days in the last month.
    const daysAgo: number[] = [];
    for (let d = 364; d >= 28; d -= 14) daysAgo.push(d);
    daysAgo.push(21, 14, 7, 0);
    const intervals = daysAgo.slice(1).map((d, i) => daysAgo[i] - d);
    const plainAverage = intervals.reduce((a, b) => a + b) / intervals.length;

    const [bread] = estimatePurchaseFrequencies(daysAgo.map(d => bought('PAN01', d)), NOW);

    expect(bread.everyDays).toBeGreaterThan(7);
    expect(bread.everyDays).toBeLessThan(plainAverage);
  });

  it('counts purchases on the same day once', () => {
    const [eggs] = estimatePurchaseFrequencies(
      [bought('HUEVOS01', 14, 9), bought('HUEVOS01', 14, 19), bought('HUEVOS01', 7), bought('HUEVOS01', 0)], NOW);

    expect(eggs.purchaseDays).toBe(3);
    expect(eggs.everyDays).toBeCloseTo(7, 6);
  });

  it('keeps the 10 most recent purchases, newest first, with the days since the previous one', () => {
    // 12 purchases every 3 days, plus a second one on the most recent day.
    const daysAgo = [33, 30, 27, 24, 21, 18, 15, 12, 9, 6, 3, 0];
    const records = [...daysAgo.map(d => bought('LECHE01', d)), bought('LECHE01', 0, 19)];

    const [milk] = estimatePurchaseFrequencies(records, NOW);

    expect(milk.recentPurchases.length).toBe(10);
    expect(milk.recentPurchases[0].date).toEqual(at(0, 19));
    expect(milk.recentPurchases.map(p => p.daysSincePrevious)).toEqual([0, 3, 3, 3, 3, 3, 3, 3, 3, 3]);
  });

  it('has no days since the previous purchase for the first one read', () => {
    const [salt] = estimatePurchaseFrequencies([20, 10, 0].map(d => bought('SAL01', d)), NOW);

    expect(salt.recentPurchases.map(p => p.daysSincePrevious)).toEqual([10, 10, undefined]);
  });

  it('needs purchases on at least 3 different days', () => {
    expect(estimatePurchaseFrequencies([bought('SAL01', 30), bought('SAL01', 2)], NOW)).toEqual([]);
  });

  it('joins the records of the old app version, which have no productId, by the product code', () => {
    const records = [
      bought('PLATAN01', 20, 10, undefined),
      bought('PLATAN01', 10, 10, undefined),
      bought('PLATAN01', 3, 10, 'banana'),
    ];

    const [bananas] = estimatePurchaseFrequencies(records, NOW);

    expect(bananas.productcode).toBe('PLATAN01');
    expect(bananas.productid).toBe('banana');
    expect(bananas.purchaseDays).toBe(3);
    expect(bananas.daysSinceLastPurchase).toBe(3);
    expect(bananas.lastPurchase).toEqual(at(3));
  });

  it('lists the most frequent products first', () => {
    const records = [
      ...[60, 30, 0].map(d => bought('ACEITE01', d)),
      ...[4, 2, 0].map(d => bought('LECHE01', d)),
      ...[21, 14, 7].map(d => bought('PAN01', d)),
    ];

    expect(estimatePurchaseFrequencies(records, NOW).map(f => f.productcode)).toEqual(['LECHE01', 'PAN01', 'ACEITE01']);
  });
});

describe('dayNumber', () => {
  it('is the same all day long and one more the next day', () => {
    expect(dayNumber(new Date(2026, 2, 29, 0, 30))).toBe(dayNumber(new Date(2026, 2, 29, 23, 30)));
    expect(dayNumber(new Date(2026, 2, 30, 0, 30)) - dayNumber(new Date(2026, 2, 29, 23, 30))).toBe(1);
  });
});
