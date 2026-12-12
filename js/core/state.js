/**
 * The two shared objects every module reads.
 *
 *   state  - the shop's data and this device's own settings (what gets saved)
 *   ui     - screen-only values: filters, open forms, scroll helpers (never saved)
 *
 * Views read these and call the persist* functions in store.js after changing data; nothing else holds app data.
 */
export const state = {
  products: [],
  services: [],
  orders: [],
  bookings: [],
  settings: { wa: '' },
  cart: {},                 // device-local: { productId: quantity }
  user: {},                 // device-local: the customer's saved name, phone and address
  lang: 'en',               // device-local: 'en' | 'ta'
  admin: true,              // false until the admin signs in (only used when the backend needs a login)
};

export const ui = {
  search: '',               // header search text
  sort: '',                 // category page sort
  filter: '',               // category page filter chip
  editing: null,            // product / service being edited in the admin sheet
  confirm: '',              // "tap again to confirm" marker
  draftImage: '',           // photo picked in the admin sheet, before saving
  rangeDays: 7,             // dashboard range
  selectedBar: null,
  expandedOrder: '',
  orderFilter: 'all',
  orderQuery: '',
  bookingFilter: 'all',
  bookingQuery: '',
  productQuery: '',
  productFilter: 'all',
  customerQuery: '',
  detailQty: 1,             // quantity in the open product sheet
  detailId: '',
  bookingForm: null,        // booking request being filled in
  lastCartCount: -1,
  rateDraft: null,          // daily-rate rows being edited
  carouselIndex: 0,
  carouselHeldAt: 0,
  carouselTimer: 0,
  entering: 1,              // play the page-enter animation on the next render
  viewportWidth: innerWidth,
};
