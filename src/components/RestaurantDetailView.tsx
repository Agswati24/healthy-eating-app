import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Minus,
  Plus,
  Search,
  Star,
  Users,
} from 'lucide-react';
import { SafeImage } from './SafeImage';
import { CustomizeModal } from './CustomizeModal';
import {
  CartEntry,
  CustomizationChoice,
  MenuItem,
  Restaurant,
  TableReservation,
} from '../types';

interface RestaurantDetailViewProps {
  restaurant: Restaurant;
  cityName: string;
  cart: CartEntry[];
  onBack: () => void;
  onAddToCart: (
    restaurant: Restaurant,
    item: MenuItem,
    selectedOptions: CustomizationChoice[]
  ) => void;
  onUpdateCartQuantity: (key: string, delta: number) => void;
  onOpenCart: () => void;
  onConfirmReservation: (reservation: TableReservation) => void;
}

const DATE_OPTIONS = ['Today', 'Tomorrow', 'Wed, 9 Dec', 'Thu, 10 Dec'];
const TIME_SLOTS = ['12:30 PM', '1:15 PM', '2:00 PM', '7:00 PM', '7:45 PM', '8:30 PM', '9:15 PM'];
const SEATING_OPTIONS = ['Garden Terrace', 'Sunlit Indoor Dining', 'Quiet Window Booth'];

export const RestaurantDetailView: React.FC<RestaurantDetailViewProps> = ({
  restaurant,
  cityName,
  cart,
  onBack,
  onAddToCart,
  onUpdateCartQuantity,
  onOpenCart,
  onConfirmReservation,
}) => {
  const [activeTab, setActiveTab] = useState<'menu' | 'reserve'>('menu');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);

  // Table booking form state
  const [dateLabel, setDateLabel] = useState(DATE_OPTIONS[0]);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[3]);
  const [guests, setGuests] = useState(2);
  const [seating, setSeating] = useState(SEATING_OPTIONS[0]);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<TableReservation | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(restaurant.menu.map((m) => m.category)));
    return ['All', ...unique];
  }, [restaurant.menu]);

  const visibleMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return restaurant.menu.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (vegOnly && !item.isVeg) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [restaurant.menu, selectedCategory, vegOnly, menuSearch]);

  const restaurantCartItems = useMemo(
    () => cart.filter((entry) => entry.restaurantId === restaurant.id),
    [cart, restaurant.id]
  );

  const restaurantCartTotal = useMemo(
    () => restaurantCartItems.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [restaurantCartItems]
  );

  const restaurantCartCount = useMemo(
    () => restaurantCartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [restaurantCartItems]
  );

  const getItemQuantity = (itemId: string) => {
    return cart
      .filter((entry) => entry.restaurantId === restaurant.id && entry.item.id === itemId)
      .reduce((sum, entry) => sum + entry.quantity, 0);
  };

  const getFirstKeyForItem = (itemId: string) => {
    const found = cart.find(
      (entry) => entry.restaurantId === restaurant.id && entry.item.id === itemId
    );
    return found?.key ?? null;
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || phone.trim().length < 7) {
      setBookingError('Please enter your full name and a valid contact number.');
      return;
    }
    setBookingError('');
    const code = `HE-TBL-${Math.floor(1000 + Math.random() * 9000)}`;
    const reservation: TableReservation = {
      bookingCode: code,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      dateLabel,
      timeSlot,
      guests,
      seating,
      guestName: guestName.trim(),
      phone: phone.trim(),
      notes: notes.trim(),
    };
    setConfirmedBooking(reservation);
    onConfirmReservation(reservation);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Breadcrumb & Back */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer inline-flex items-center gap-2 text-sm font-medium text-[#3D4540] hover:text-[#15803D] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {cityName} kitchens</span>
        </button>

        <span className="hidden sm:inline text-xs text-[#636D66]">
          Home / {cityName} / {restaurant.locality} / {restaurant.name}
        </span>
      </div>

      {/* Editorial Photo Strip (2-Column Balanced Split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-8 items-stretch">
        <div className="lg:col-span-8 aspect-[16/10] lg:aspect-auto lg:h-[360px] rounded-2xl overflow-hidden bg-[#F7F9F7]">
          <SafeImage
            src={restaurant.galleryImages[0] || restaurant.heroImage}
            alt={restaurant.name}
            className="w-full h-full object-cover"
            loading="eager"
            fallbackTitle={restaurant.name}
          />
        </div>
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4 lg:h-[360px]">
          <div className="aspect-[4/3] lg:aspect-auto lg:h-full rounded-2xl overflow-hidden bg-[#F7F9F7]">
            <SafeImage
              src={restaurant.galleryImages[1] || restaurant.heroImage}
              alt={`${restaurant.name} dining atmosphere`}
              className="w-full h-full object-cover"
              fallbackTitle={restaurant.name}
            />
          </div>
          <div className="aspect-[4/3] lg:aspect-auto lg:h-full rounded-2xl overflow-hidden bg-[#F7F9F7]">
            <SafeImage
              src={restaurant.galleryImages[2] || restaurant.heroImage}
              alt={`${restaurant.name} seasonal plate`}
              className="w-full h-full object-cover"
              fallbackTitle={restaurant.name}
            />
          </div>
        </div>
      </div>

      {/* Restaurant Identity Header */}
      <div className="pb-6 border-b border-[#E4E9E5] flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#181C19] mb-2">
            {restaurant.name}
          </h1>
          <p className="text-[15px] text-[#3D4540] mb-1.5">
            {restaurant.cuisines.join(', ')} · {restaurant.nutritionSummary}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#636D66]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#15803D] shrink-0" aria-hidden="true" />
              {restaurant.address}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-4 w-4 text-[#15803D] shrink-0" aria-hidden="true" />
              Open {restaurant.openHours}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-medium text-[#181C19]">
              ₹{restaurant.costForTwo} for two
            </span>
          </div>
        </div>

        {/* Rating Block */}
        <div className="flex items-center gap-3 shrink-0 self-start rounded-xl border border-[#E4E9E5] px-4 py-3 bg-[#F7F9F7]">
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#15803D] text-white text-base font-bold tabular-nums">
            <span>{restaurant.rating.toFixed(1)}</span>
            <Star className="h-4 w-4 fill-current" aria-hidden="true" />
          </div>
          <div className="text-xs leading-snug">
            <p className="font-semibold text-[#181C19] tabular-nums">
              {restaurant.reviewCount} ratings
            </p>
            <p className="text-[#636D66] tabular-nums">
              {restaurant.deliveryMinutes} min delivery
            </p>
          </div>
        </div>
      </div>

      {/* Mode Switcher Tabs: Order Online vs Book a Table */}
      <div className="flex items-center gap-8 border-b border-[#E4E9E5] mb-8">
        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          className={`cursor-pointer py-4 text-base font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'menu'
              ? 'border-[#15803D] text-[#15803D]'
              : 'border-transparent text-[#636D66] hover:text-[#181C19]'
          }`}
        >
          Order Online
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reserve')}
          className={`cursor-pointer py-4 text-base font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'reserve'
              ? 'border-[#15803D] text-[#15803D]'
              : 'border-transparent text-[#636D66] hover:text-[#181C19]'
          }`}
        >
          Book a Table
        </button>
      </div>

      {activeTab === 'menu' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Left Category Navigation */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24">
            <h2 className="text-xs font-semibold text-[#636D66] mb-3 px-3">
              Menu Categories
            </h2>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                const count =
                  cat === 'All'
                    ? restaurant.menu.length
                    : restaurant.menu.filter((m) => m.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-3 transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#F0FDF4] text-[#15803D] font-semibold'
                        : 'text-[#3D4540] hover:bg-[#F7F9F7]'
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="text-xs text-[#636D66] tabular-nums">{count}</span>
                  </button>
                );
              })}
            </nav>

            {/* Contiguous Live Bag Summary Card (Desktop) */}
            {restaurantCartCount > 0 && (
              <div className="hidden lg:block mt-6 p-5 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4]">
                <p className="text-sm font-semibold text-[#14532D] mb-1 tabular-nums">
                  {restaurantCartCount}{' '}
                  {restaurantCartCount === 1 ? 'dish' : 'dishes'} in your bag
                </p>
                <p className="text-xs text-[#166534] mb-4 tabular-nums">
                  Subtotal ₹{restaurantCartTotal} · Ready for checkout
                </p>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="cursor-pointer w-full py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
                >
                  View Bag &amp; Checkout
                </button>
              </div>
            )}
          </aside>

          {/* Right Menu List */}
          <div className="lg:col-span-9">
            {/* In-Menu Search & Veg Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="h-4 w-4 text-[#636D66] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Search within this menu..."
                  aria-label="Search within this menu"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E4E9E5] bg-white text-sm text-[#181C19] placeholder:text-[#636D66] focus:border-[#15803D] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setVegOnly((prev) => !prev)}
                aria-pressed={vegOnly}
                className={`cursor-pointer inline-flex items-center gap-2.5 px-4 py-2.5 min-h-[44px] rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  vegOnly
                    ? 'bg-[#F0FDF4] border-[#15803D] text-[#15803D]'
                    : 'bg-white border-[#E4E9E5] text-[#3D4540] hover:bg-[#F7F9F7]'
                }`}
              >
                <span
                  className="h-4 w-4 rounded-sm border-2 border-[#15803D] flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <span className="h-2 w-2 rounded-full bg-[#15803D]" />
                </span>
                <span>Veg only</span>
              </button>
            </div>

            {visibleMenu.length === 0 ? (
              <div className="rounded-2xl border border-[#E4E9E5] bg-[#F7F9F7] p-10 text-center">
                <p className="text-base font-semibold text-[#181C19] mb-1">
                  No dishes found
                </p>
                <p className="text-sm text-[#636D66]">
                  Try clearing your search term or switching menu categories.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E4E9E5] border-t border-b border-[#E4E9E5]">
                {visibleMenu.map((item) => {
                  const qty = getItemQuantity(item.id);
                  const firstKey = getFirstKeyForItem(item.id);

                  return (
                    <div
                      key={item.id}
                      className="py-6 flex flex-col sm:flex-row items-start justify-between gap-5"
                    >
                      <div className="flex-1 min-w-0">
                        {/* Accessible Dietary Indicator + Unboxed Bestseller Metadata */}
                        <div className="flex items-center gap-2.5 text-xs mb-1.5">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#3D4540]">
                            <span
                              className={`h-3.5 w-3.5 rounded-[3px] border-[1.5px] flex items-center justify-center shrink-0 ${
                                item.isVeg ? 'border-[#15803D]' : 'border-[#B45309]'
                              }`}
                              aria-hidden="true"
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  item.isVeg ? 'bg-[#15803D]' : 'bg-[#B45309]'
                                }`}
                              />
                            </span>
                            <span>{item.isVeg ? 'Veg' : 'Non-Veg'}</span>
                          </span>
                          {item.isBestseller && (
                            <>
                              <span className="text-[#CBD5CE]" aria-hidden="true">
                                ·
                              </span>
                              <span className="font-semibold text-[#15803D]">
                                Chef Recommended
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="text-base sm:text-lg font-semibold text-[#181C19] leading-snug mb-1">
                          {item.name}
                        </h3>

                        <p className="text-base font-semibold text-[#181C19] tabular-nums mb-2">
                          ₹{item.price}
                        </p>

                        <p className="text-sm text-[#4A524C] leading-relaxed max-w-[60ch] mb-2">
                          {item.description}
                        </p>

                        <p className="text-xs text-[#636D66] tabular-nums">
                          {item.calories} kcal · {item.proteinGrams}g protein
                          {item.customizations && item.customizations.length > 0
                            ? ' · Customizable'
                            : ''}
                        </p>
                      </div>

                      {/* Dish Thumbnail & Contiguous Add / Stepper Action */}
                      <div className="w-full sm:w-36 shrink-0 flex sm:flex-col items-center justify-between sm:justify-start gap-3">
                        <div className="w-28 sm:w-36 aspect-[4/3] rounded-xl overflow-hidden bg-[#F7F9F7] border border-[#E4E9E5] shrink-0">
                          <SafeImage
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            fallbackTitle={item.name}
                          />
                        </div>

                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (item.customizations && item.customizations.length > 0) {
                                setCustomizingItem(item);
                              } else {
                                onAddToCart(restaurant, item, []);
                              }
                            }}
                            className="cursor-pointer w-28 sm:w-full h-10 rounded-lg border border-[#15803D] bg-[#F0FDF4] hover:bg-[#15803D] text-[#15803D] hover:text-white text-sm font-semibold transition-colors whitespace-nowrap"
                          >
                            Add
                          </button>
                        ) : (
                          <div className="w-28 sm:w-full h-10 rounded-lg bg-[#15803D] text-white flex items-center justify-between px-1.5">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() => {
                                if (firstKey) onUpdateCartQuantity(firstKey, -1);
                              }}
                              className="cursor-pointer h-8 w-8 rounded-md flex items-center justify-center hover:bg-[#166534] transition-colors"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="text-sm font-bold tabular-nums">{qty}</span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => {
                                if (item.customizations && item.customizations.length > 0) {
                                  setCustomizingItem(item);
                                } else if (firstKey) {
                                  onUpdateCartQuantity(firstKey, 1);
                                }
                              }}
                              className="cursor-pointer h-8 w-8 rounded-md flex items-center justify-center hover:bg-[#166534] transition-colors"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Table Reservation Panel */
        <div className="max-w-2xl">
          {confirmedBooking ? (
            <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-6 sm:p-8">
              <div className="flex items-start gap-3 mb-4">
                <CheckCircle2 className="h-6 w-6 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-xl font-bold text-[#14532D]">
                    Table Reserved at {confirmedBooking.restaurantName}
                  </h2>
                  <p className="text-sm text-[#166534] mt-1 tabular-nums">
                    Booking Code: <span className="font-semibold">{confirmedBooking.bookingCode}</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#BBF7D0] text-sm text-[#14532D] my-5">
                <div>
                  <p className="text-xs text-[#166534]">Date &amp; Time</p>
                  <p className="font-semibold tabular-nums">
                    {confirmedBooking.dateLabel} · {confirmedBooking.timeSlot}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#166534]">Party &amp; Seating</p>
                  <p className="font-semibold tabular-nums">
                    {confirmedBooking.guests} Guests · {confirmedBooking.seating}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#166534]">Guest</p>
                  <p className="font-semibold">{confirmedBooking.guestName}</p>
                </div>
                <div>
                  <p className="text-xs text-[#166534]">Contact</p>
                  <p className="font-semibold tabular-nums">{confirmedBooking.phone}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="cursor-pointer px-4 py-2.5 rounded-xl border border-[#15803D] text-[#15803D] hover:bg-white text-sm font-semibold transition-colors"
                >
                  Make another booking
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('menu')}
                  className="cursor-pointer px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
                >
                  Explore Menu
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleBookingSubmit}
              className="rounded-2xl border border-[#E4E9E5] bg-white p-6 sm:p-8 space-y-6"
            >
              <div>
                <h2 className="text-xl font-semibold text-[#181C19]">
                  Reserve a table at {restaurant.name}
                </h2>
                <p className="text-sm text-[#636D66] mt-1">
                  Instant confirmation with complimentary garden welcome drink on weekday reservations.
                </p>
              </div>

              {/* Date Selection */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#181C19] mb-2.5">
                  <Calendar className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                  Select Date
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {DATE_OPTIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDateLabel(d)}
                      className={`cursor-pointer py-2.5 px-3 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap ${
                        dateLabel === d
                          ? 'bg-[#15803D] text-white border-[#15803D]'
                          : 'bg-white text-[#3D4540] border-[#E4E9E5] hover:border-[#15803D]/50'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Guests & Seating */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="booking-guests"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[#181C19] mb-2"
                  >
                    <Users className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                    Number of Guests
                  </label>
                  <select
                    id="booking-guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="cursor-pointer w-full h-11 px-3.5 rounded-xl border border-[#E4E9E5] bg-white text-sm text-[#181C19] focus:border-[#15803D] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-seating"
                    className="block text-sm font-semibold text-[#181C19] mb-2"
                  >
                    Seating Preference
                  </label>
                  <select
                    id="booking-seating"
                    value={seating}
                    onChange={(e) => setSeating(e.target.value)}
                    className="cursor-pointer w-full h-11 px-3.5 rounded-xl border border-[#E4E9E5] bg-white text-sm text-[#181C19] focus:border-[#15803D] focus:outline-none"
                  >
                    {SEATING_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Time Slots */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#181C19] mb-2.5">
                  <Clock className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                  Available Time Slots
                </label>
                <div className="flex flex-wrap gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`cursor-pointer px-3.5 py-2.5 rounded-xl border text-sm font-medium tabular-nums transition-colors whitespace-nowrap ${
                        timeSlot === slot
                          ? 'bg-[#F0FDF4] border-[#15803D] text-[#15803D] font-semibold'
                          : 'bg-white border-[#E4E9E5] text-[#3D4540] hover:bg-[#F7F9F7]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Guest Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="guest-name" className="block text-sm font-medium text-[#181C19] mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E4E9E5] text-sm text-[#181C19] focus:border-[#15803D] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="guest-phone" className="block text-sm font-medium text-[#181C19] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="guest-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 98765 43210"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E4E9E5] text-sm text-[#181C19] focus:border-[#15803D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="guest-notes" className="block text-sm font-medium text-[#181C19] mb-1.5">
                  Dietary Notes (Optional)
                </label>
                <input
                  id="guest-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gluten-free, nut allergy, anniversary table..."
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E4E9E5] text-sm text-[#181C19] focus:border-[#15803D] focus:outline-none"
                />
              </div>

              {bookingError && (
                <p className="text-sm font-medium text-[#B91C1C]" role="alert">
                  {bookingError}
                </p>
              )}

              <button
                type="submit"
                className="cursor-pointer w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
              >
                Confirm Table Reservation
              </button>
            </form>
          )}
        </div>
      )}

      {/* Dish Customization Modal */}
      {customizingItem && (
        <CustomizeModal
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
          onConfirm={(selectedOptions) => {
            onAddToCart(restaurant, customizingItem, selectedOptions);
            setCustomizingItem(null);
          }}
        />
      )}
    </div>
  );
};
