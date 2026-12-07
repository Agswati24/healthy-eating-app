import { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { HeroSearch } from './components/HeroSearch';
import { LandingSections } from './components/LandingSections';
import { RestaurantDetailView } from './components/RestaurantDetailView';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { CITIES, COLLECTIONS, RESTAURANTS } from './data/catalog';
import {
  CartEntry,
  CityConfig,
  ConfirmedOrder,
  CustomizationChoice,
  DiningMode,
  MenuItem,
  Restaurant,
  TableReservation,
} from './types';

export default function App() {
  const [selectedCity, setSelectedCity] = useState<CityConfig>(CITIES[0]);
  const [activeMode, setActiveMode] = useState<DiningMode>('delivery');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null);
  const [activeLocality, setActiveLocality] = useState<string | null>(null);
  const [selectedCuisine, setSelectedCuisine] = useState<string>('All');
  const [onlyHighRated, setOnlyHighRated] = useState(false);
  const [onlyPureVeg, setOnlyPureVeg] = useState(false);
  const [onlyHighProtein, setOnlyHighProtein] = useState(false);
  const [onlyFastDelivery, setOnlyFastDelivery] = useState(false);
  const [sortBy, setSortBy] = useState<string>('relevance');

  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState<ConfirmedOrder | null>(null);
  const [latestReservation, setLatestReservation] = useState<TableReservation | null>(null);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = RESTAURANTS.filter((restaurant) => {
      if (!activeCollectionId && !activeLocality && !q) {
        if (!restaurant.modes.includes(activeMode)) return false;
      }
      if (activeCollectionId && !restaurant.collectionIds.includes(activeCollectionId)) {
        return false;
      }
      if (
        activeLocality &&
        selectedCity.id === 'bengaluru' &&
        restaurant.locality.toLowerCase() !== activeLocality.toLowerCase()
      ) {
        return false;
      }
      if (selectedCuisine !== 'All') {
        const matchesPrimary = restaurant.primaryCategory === selectedCuisine;
        const matchesCuisine = restaurant.cuisines.some(
          (c) => c.toLowerCase() === selectedCuisine.toLowerCase()
        );
        if (!matchesPrimary && !matchesCuisine) return false;
      }
      if (onlyHighRated && restaurant.rating < 4.7) return false;
      if (onlyPureVeg && !restaurant.isPureVeg) return false;
      if (onlyHighProtein && !restaurant.isHighProtein) return false;
      if (onlyFastDelivery && restaurant.deliveryMinutes > 25) return false;

      if (q) {
        const inName = restaurant.name.toLowerCase().includes(q);
        const inCuisine = restaurant.cuisines.some((c) => c.toLowerCase().includes(q));
        const inLocality = restaurant.locality.toLowerCase().includes(q);
        const inMenu = restaurant.menu.some(
          (m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
        );
        if (!inName && !inCuisine && !inLocality && !inMenu) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'delivery') {
      sorted.sort((a, b) => a.deliveryMinutes - b.deliveryMinutes);
    } else if (sortBy === 'cost-asc') {
      sorted.sort((a, b) => a.costForTwo - b.costForTwo);
    } else if (sortBy === 'cost-desc') {
      sorted.sort((a, b) => b.costForTwo - a.costForTwo);
    }
    return sorted;
  }, [
    activeMode,
    activeCollectionId,
    activeLocality,
    selectedCity.id,
    selectedCuisine,
    onlyHighRated,
    onlyPureVeg,
    onlyHighProtein,
    onlyFastDelivery,
    searchQuery,
    sortBy,
  ]);

  const handleSelectCity = (city: CityConfig) => {
    setSelectedCity(city);
    setActiveLocality(null);
  };

  const handleClearAllFilters = () => {
    setActiveCollectionId(null);
    setActiveLocality(null);
    setSelectedCuisine('All');
    setOnlyHighRated(false);
    setOnlyPureVeg(false);
    setOnlyHighProtein(false);
    setOnlyFastDelivery(false);
    setSearchQuery('');
    setSortBy('relevance');
  };

  const handleSelectNavSection = (
    section: 'delivery' | 'dining' | 'collections' | 'localities'
  ) => {
    setSelectedRestaurant(null);
    if (section === 'delivery' || section === 'dining') {
      setActiveMode(section);
      setActiveCollectionId(null);
      setTimeout(() => {
        document.getElementById('restaurant-catalog')?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else if (section === 'collections') {
      setTimeout(() => {
        document.getElementById('collections-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else if (section === 'localities') {
      setTimeout(() => {
        document.getElementById('localities-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    }
  };

  const handleSelectRestaurant = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (
    restaurant: Restaurant,
    item: MenuItem,
    selectedOptions: CustomizationChoice[]
  ) => {
    const optionKey = selectedOptions
      .map((o) => o.id)
      .sort()
      .join('+');
    const key = `${restaurant.id}::${item.id}::${optionKey}`;
    const unitPrice =
      item.price + selectedOptions.reduce((sum, opt) => sum + opt.priceDelta, 0);

    setCart((prev) => {
      // If switching restaurant, keep cart single-restaurant like Zomato
      const sameRestaurant = prev.length === 0 || prev[0].restaurantId === restaurant.id;
      const baseCart = sameRestaurant ? prev : [];

      const existingIndex = baseCart.findIndex((entry) => entry.key === key);
      if (existingIndex >= 0) {
        const updated = [...baseCart];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + 1,
        };
        return updated;
      }

      return [
        ...baseCart,
        {
          key,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          item,
          selectedOptions,
          unitPrice,
          quantity: 1,
        },
      ];
    });
  };

  const handleUpdateCartQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handlePlaceOrder = (order: ConfirmedOrder) => {
    setActiveOrder(order);
    setCart([]);
  };

  const handleAdvanceOrderStage = () => {
    setActiveOrder((prev) => {
      if (!prev) return null;
      return { ...prev, stageIndex: Math.min(3, prev.stageIndex + 1) };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#181C19]">
      <Header
        activeMode={activeMode}
        isViewingRestaurant={Boolean(selectedRestaurant)}
        cartCount={totalCartCount}
        onGoHome={() => {
          setSelectedRestaurant(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectNavSection={handleSelectNavSection}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Post-action confirmation strip (only rendered after user places an order or books a table) */}
      {(activeOrder || latestReservation) && (
        <div className="bg-[#F0FDF4] border-b border-[#BBF7D0]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#14532D]">
            {activeOrder ? (
              <div className="flex items-center gap-3">
                <span className="font-semibold tabular-nums">
                  Active Order #{activeOrder.orderNumber}
                </span>
                <span>·</span>
                <span>{activeOrder.restaurantName}</span>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="cursor-pointer font-semibold text-[#15803D] underline underline-offset-2"
                >
                  Track order
                </button>
              </div>
            ) : (
              latestReservation && (
                <div className="flex items-center gap-2">
                  <span className="font-semibold tabular-nums">
                    Table Confirmed ({latestReservation.bookingCode})
                  </span>
                  <span>·</span>
                  <span>
                    {latestReservation.restaurantName} · {latestReservation.dateLabel},{' '}
                    {latestReservation.timeSlot}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      )}

      <main className="flex-1">
        {selectedRestaurant ? (
          <RestaurantDetailView
            restaurant={selectedRestaurant}
            cityName={selectedCity.name}
            cart={cart}
            onBack={() => setSelectedRestaurant(null)}
            onAddToCart={handleAddToCart}
            onUpdateCartQuantity={handleUpdateCartQuantity}
            onOpenCart={() => setIsCartOpen(true)}
            onConfirmReservation={(reservation) => setLatestReservation(reservation)}
          />
        ) : (
          <>
            <HeroSearch
              cities={CITIES}
              selectedCity={selectedCity}
              onSelectCity={handleSelectCity}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              restaurants={RESTAURANTS}
              onSelectRestaurant={handleSelectRestaurant}
            />

            <LandingSections
              selectedCity={selectedCity}
              activeMode={activeMode}
              onSelectMode={setActiveMode}
              collections={COLLECTIONS}
              activeCollectionId={activeCollectionId}
              onSelectCollection={setActiveCollectionId}
              activeLocality={activeLocality}
              onSelectLocality={setActiveLocality}
              selectedCuisine={selectedCuisine}
              onSelectCuisine={setSelectedCuisine}
              onlyHighRated={onlyHighRated}
              onToggleHighRated={() => setOnlyHighRated((prev) => !prev)}
              onlyPureVeg={onlyPureVeg}
              onTogglePureVeg={() => setOnlyPureVeg((prev) => !prev)}
              onlyHighProtein={onlyHighProtein}
              onToggleHighProtein={() => setOnlyHighProtein((prev) => !prev)}
              onlyFastDelivery={onlyFastDelivery}
              onToggleFastDelivery={() => setOnlyFastDelivery((prev) => !prev)}
              sortBy={sortBy}
              onSortChange={setSortBy}
              filteredRestaurants={filteredRestaurants}
              searchQuery={searchQuery}
              onClearAllFilters={handleClearAllFilters}
              onSelectRestaurant={handleSelectRestaurant}
            />
          </>
        )}
      </main>

      <Footer
        cities={CITIES}
        selectedCity={selectedCity}
        onSelectCity={handleSelectCity}
        onSelectNavSection={handleSelectNavSection}
      />

      <CartDrawer
        isOpen={isCartOpen}
        cart={cart}
        cityName={selectedCity.name}
        activeOrder={activeOrder}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onClearCart={() => setCart([])}
        onPlaceOrder={handlePlaceOrder}
        onAdvanceOrderStage={handleAdvanceOrderStage}
      />
    </div>
  );
}
