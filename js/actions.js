/**
 * Action registry: maps every data-act / data-input / data-change / data-enter name used in the markup to its handler.
 * The dispatcher in core/events.js looks handlers up here, so there are no inline onclick attributes anywhere.
 */
import {registerActions} from './core/events.js';
import {adminSignIn, adminSignOut} from './admin/auth.js';
import {cancelBookingConfirm, presetBookingFilter, searchBookings, setBookingFilter, setBookingStatus} from './admin/bookings.js';
import {searchCustomers} from './admin/customers.js';
import {selectBar, setRangeDays} from './admin/dashboard.js';
import {cancelOrderConfirm, presetOrderFilter, searchOrders, setOrderFilter, setOrderStatus, toggleOrderExpand} from './admin/orders.js';
import {adjustStock, deleteProduct, pickImage, productForm, saveProduct, searchProducts, setProductFilter, toggleProductVisible} from './admin/products.js';
import {deleteService, pickServiceIcon, saveService, serviceForm, toggleServiceAvailable} from './admin/services.js';
import {addRateRow, removeRateRow, saveRates, saveShopDetails, saveWhatsApp} from './admin/settings.js';
import {searchShop} from './components/header.js';
import {setShopFilter} from './components/product-card.js';
import {openProduct, productSheetAdd, productSheetQty} from './components/product-sheet.js';
import {closeSheet, closeSheetFromBackdrop, closeSheetThen} from './components/sheet.js';
import {changeCartQty} from './core/cart.js';
import {setLanguage, toggleLanguage} from './core/language.js';
import {logout, replaySplash, saveProfile} from './views/account.js';
import {bookingStep, openBooking, requestVisit, setBookingDate, setBookingField, setBookingSlot, submitBooking} from './views/booking.js';
import {orderViaWhatsApp, placeOrder} from './views/cart.js';
import {setSort} from './views/catalog.js';
import {scrollToSection} from './views/services.js';

registerActions({
  addRateRow,
  adjustStock,
  adminSignIn,
  adminSignOut,
  bookingStep,
  cancelBookingConfirm,
  cancelOrderConfirm,
  changeCartQty,
  closeSheet,
  closeSheetFromBackdrop,
  closeSheetThen,
  deleteProduct,
  deleteService,
  logout,
  openBooking,
  openProduct,
  orderViaWhatsApp,
  pickImage,
  pickServiceIcon,
  placeOrder,
  presetBookingFilter,
  presetOrderFilter,
  productForm,
  productSheetAdd,
  productSheetQty,
  removeRateRow,
  replaySplash,
  requestVisit,
  saveProduct,
  saveProfile,
  saveRates,
  saveService,
  saveShopDetails,
  saveWhatsApp,
  scrollToSection,
  searchBookings,
  searchCustomers,
  searchOrders,
  searchProducts,
  searchShop,
  selectBar,
  serviceForm,
  setBookingDate,
  setBookingField,
  setBookingFilter,
  setBookingSlot,
  setBookingStatus,
  setLanguage,
  setOrderFilter,
  setOrderStatus,
  setProductFilter,
  setRangeDays,
  setShopFilter,
  setSort,
  submitBooking,
  toggleLanguage,
  toggleOrderExpand,
  toggleProductVisible,
  toggleServiceAvailable,
});
