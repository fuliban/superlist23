// One purchase as shown in the purchase history screen.
export interface PurchaseHistoryEntry {
    productid:string,
    // The product's description, or its code when the product no longer exists.
    description:string,
    date:Date
}
