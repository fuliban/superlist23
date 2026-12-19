import { HistoricModel } from "./historic-model";

// How often a product is bought, estimated from the purchase history.
export interface PurchaseFrequency {
    // From the most recent record that has one; records of the old app version only have the code.
    productid:string|undefined;
    productcode:string;
    // Estimated days between purchases: a weighted average of the intervals, not rounded.
    everyDays:number;
    lastPurchase:Date;
    daysSinceLastPurchase:number;
    // Distinct days on which it was bought.
    purchaseDays:number;
    // The most recent purchases (at most FREQUENCY_RECENT_PURCHASES), newest first, to check the estimate.
    recentPurchases:RecentPurchase[];
}

export interface RecentPurchase {
    date:Date;
    // Calendar days since the previous purchase (0 on the same day); undefined for the first one read.
    daysSincePrevious:number|undefined;
}

// How many recent purchases each PurchaseFrequency keeps.
export const FREQUENCY_RECENT_PURCHASES=10;

// How much history is read: older intervals would weigh almost nothing.
export const FREQUENCY_WINDOW_DAYS=365;
// An interval this many days old counts half as much as one ending today.
export const FREQUENCY_HALF_LIFE_DAYS=90;
// A product needs this many purchase days (two intervals) to get a frequency.
export const FREQUENCY_MIN_PURCHASE_DAYS=3;

const MS_PER_DAY=24*60*60*1000;

// Calendar day number in local time, so purchases on the same day count once
// and daylight saving changes do not shift the count.
export function dayNumber(date:Date): number {
    return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())/MS_PER_DAY);
}

// For each product bought on at least FREQUENCY_MIN_PURCHASE_DAYS distinct days, the
// estimated days between purchases, most frequent first.
//
// The intervals between consecutive purchase days are averaged with weights that halve
// every FREQUENCY_HALF_LIFE_DAYS of age (age measured from the interval's end to today),
// so recent habits count more than old ones and the estimate follows changes in a few weeks.
export function estimatePurchaseFrequencies(records:HistoricModel[], now:Date): PurchaseFrequency[] {
    const today=dayNumber(now);

    // Records of the old app version have no productId but always a code, so group by code.
    const byProduct=new Map<string, HistoricModel[]>();
    for (const record of records) {
        const key=record.productcode || record.productid;
        if (!key) continue;
        const group=byProduct.get(key) ?? [];
        group.push(record);
        byProduct.set(key, group);
    }

    const frequencies:PurchaseFrequency[]=[];
    for (const group of byProduct.values()) {
        const sorted=[...group].sort((a,b)=>a.date.getTime()-b.date.getTime());
        const days=[...new Set(sorted.map(record=>dayNumber(record.date)))];
        if (days.length<FREQUENCY_MIN_PURCHASE_DAYS) continue;

        let weightedSum=0;
        let totalWeight=0;
        for (let i=1; i<days.length; i++) {
            const weight=Math.pow(0.5, (today-days[i])/FREQUENCY_HALF_LIFE_DAYS);
            weightedSum+=weight*(days[i]-days[i-1]);
            totalWeight+=weight;
        }

        const last=sorted[sorted.length-1];
        frequencies.push({
            productid:[...sorted].reverse().find(record=>record.productid)?.productid,
            productcode:last.productcode,
            everyDays:weightedSum/totalWeight,
            lastPurchase:last.date,
            daysSinceLastPurchase:today-days[days.length-1],
            purchaseDays:days.length,
            recentPurchases:sorted.map((record, i)=>({
                date:record.date,
                daysSincePrevious:i>0 ? dayNumber(record.date)-dayNumber(sorted[i-1].date) : undefined,
            })).slice(-FREQUENCY_RECENT_PURCHASES).reverse(),
        });
    }

    return frequencies.sort((a,b)=>a.everyDays-b.everyDays);
}
