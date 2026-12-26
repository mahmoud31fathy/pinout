const format = new Intl.NumberFormat("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 28500 becomes "285.00". Prices are stored in piastres, 100 to the pound. */
export const amount = (piastres: number) => format.format(piastres / 100);
export const egp = (piastres: number) => `EGP ${amount(piastres)}`;
