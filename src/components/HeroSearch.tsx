import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, MapPin, Search, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { SafeImage } from './SafeImage';
import { CityConfig, MenuItem, Restaurant } from '../types';
import { IMAGES } from '../data/catalog';

interface HeroSearchProps {
  cities: CityConfig[];
  selectedCity: CityConfig;
  onSelectCity: (city: CityConfig) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  restaurants: Restaurant[];
  onSelectRestaurant: (restaurant: Restaurant) => void;
}

export const HeroSearch: React.FC<HeroSearchProps> = ({
  cities,
  selectedCity,
  onSelectCity,
  searchQuery,
  onSearchChange,
  restaurants,
  onSelectRestaurant,
}) => {
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setCityMenuOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { matchedRestaurants: [], matchedDishes: [] };

    const matchedRestaurants = restaurants
      .filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
          r.locality.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedDishes: Array<{ dish: MenuItem; restaurant: Restaurant }> = [];
    for (const r of restaurants) {
      for (const dish of r.menu) {
        if (
          dish.name.toLowerCase().includes(q) ||
          dish.description.toLowerCase().includes(q)
        ) {
          matchedDishes.push({ dish, restaurant: r });
        }
        if (matchedDishes.length >= 4) break;
      }
      if (matchedDishes.length >= 4) break;
    }

    return { matchedRestaurants, matchedDishes };
  }, [restaurants, searchQuery]);

  const showSuggestions =
    searchFocused &&
    searchQuery.trim().length > 0 &&
    (suggestions.matchedRestaurants.length > 0 || suggestions.matchedDishes.length > 0);

  return (
    <section className="relative w-full min-h-[430px] sm:min-h-[470px] flex items-center justify-center bg-[#121814]">
      {/* Full-bleed editorial culinary photograph */}
      <div className="absolute inset-0 overflow-hidden">
        <SafeImage
          src={IMAGES.heroFeast}
          alt="Fresh farm-to-table quinoa bowl, roasted heirloom vegetables, and green tonic on dark slate"
          className="w-full h-full object-cover object-center"
          loading="eager"
          fallbackTitle="Healthy Eating Harvest Table"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/58 to-black/75"
          aria-hidden="true"
        />
      </div>

      {/* Centered Zomato-inspired Hero Lockup & Unified Split Search Bar */}
      <div className="relative z-10 w-full max-w-[820px] mx-auto px-4 sm:px-6 py-14 sm:py-16 text-center">
        <div className="mb-5 flex justify-center">
          <BrandLogo variant="hero" />
        </div>

        <h1
          className="text-2xl sm:text-3xl md:text-[36px] font-medium text-white leading-tight tracking-tight max-w-2xl mx-auto mb-8"
          style={{ textWrap: 'balance' }}
        >
          Discover the best healthy food &amp; drinks in {selectedCity.name}
        </h1>

        {/* Unified Split Search Bar (Location Selector + Instant Dish/Restaurant Search) */}
        <div ref={containerRef} className="relative max-w-[760px] mx-auto text-left">
          <div className="flex flex-col sm:flex-row items-stretch bg-white rounded-xl shadow-[0_14px_40px_rgba(0,0,0,0.28)] border border-white/20">
            {/* Location Selector */}
            <div className="relative sm:w-[250px] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setCityMenuOpen((prev) => !prev);
                  setSearchFocused(false);
                }}
                aria-expanded={cityMenuOpen}
                aria-haspopup="listbox"
                className="cursor-pointer w-full h-[54px] px-4 flex items-center justify-between gap-2 text-left rounded-t-xl sm:rounded-l-xl sm:rounded-tr-none hover:bg-[#F7F9F7] transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <MapPin className="h-5 w-5 text-[#15803D] shrink-0" aria-hidden="true" />
                  <span className="text-[15px] font-medium text-[#181C19] truncate">
                    {selectedCity.neighborhoodLabel}
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#636D66] shrink-0 transition-transform duration-150 ${
                    cityMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {cityMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Select city"
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 bg-white rounded-xl border border-[#E4E9E5] shadow-xl py-1.5"
                >
                  {cities.map((city) => {
                    const active = city.id === selectedCity.id;
                    return (
                      <button
                        key={city.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          onSelectCity(city);
                          setCityMenuOpen(false);
                        }}
                        className={`cursor-pointer w-full px-4 py-2.5 flex items-center justify-between text-sm transition-colors ${
                          active
                            ? 'bg-[#F0FDF4] text-[#15803D] font-semibold'
                            : 'text-[#181C19] hover:bg-[#F7F9F7]'
                        }`}
                      >
                        <span>{city.neighborhoodLabel}</span>
                        <span className="text-xs text-[#636D66] tabular-nums">
                          {city.localities.length} areas
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Vertical Divider */}
            <div className="hidden sm:block w-px my-3 bg-[#E4E9E5] shrink-0" aria-hidden="true" />
            <div className="sm:hidden h-px mx-4 bg-[#E4E9E5]" aria-hidden="true" />

            {/* Search Input */}
            <div className="relative flex-1 flex items-center h-[54px] px-4">
              <Search className="h-5 w-5 text-[#636D66] shrink-0 mr-3" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => {
                  setSearchFocused(true);
                  setCityMenuOpen(false);
                }}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search for restaurant, cuisine, or a healthy dish"
                aria-label="Search for restaurant, cuisine, or a healthy dish"
                className="w-full bg-transparent text-[15px] text-[#181C19] placeholder:text-[#636D66] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="cursor-pointer p-1.5 text-[#636D66] hover:text-[#181C19] transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Instant Search Results Dropdown */}
          {showSuggestions && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 bg-white rounded-xl border border-[#E4E9E5] shadow-2xl overflow-hidden divide-y divide-[#E4E9E5]">
              {suggestions.matchedRestaurants.length > 0 && (
                <div className="p-2">
                  <p className="px-3 py-1.5 text-xs font-medium text-[#636D66]">
                    Restaurants
                  </p>
                  {suggestions.matchedRestaurants.map((restaurant) => (
                    <button
                      key={restaurant.id}
                      type="button"
                      onClick={() => {
                        onSelectRestaurant(restaurant);
                        setSearchFocused(false);
                      }}
                      className="cursor-pointer w-full px-3 py-2 rounded-lg flex items-center gap-3 hover:bg-[#F0FDF4] transition-colors text-left"
                    >
                      <SafeImage
                        src={restaurant.heroImage}
                        alt={restaurant.name}
                        className="w-12 h-10 rounded-md object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#181C19] truncate">
                          {restaurant.name}
                        </p>
                        <p className="text-xs text-[#636D66] truncate">
                          {restaurant.cuisines.join(', ')} · {restaurant.locality}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#15803D] tabular-nums shrink-0">
                        {restaurant.rating.toFixed(1)} ★
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {suggestions.matchedDishes.length > 0 && (
                <div className="p-2">
                  <p className="px-3 py-1.5 text-xs font-medium text-[#636D66]">
                    Matching Dishes
                  </p>
                  {suggestions.matchedDishes.map(({ dish, restaurant }) => (
                    <button
                      key={dish.id}
                      type="button"
                      onClick={() => {
                        onSelectRestaurant(restaurant);
                        setSearchFocused(false);
                      }}
                      className="cursor-pointer w-full px-3 py-2 rounded-lg flex items-center justify-between gap-3 hover:bg-[#F0FDF4] transition-colors text-left"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#181C19] truncate">
                          {dish.name}
                        </p>
                        <p className="text-xs text-[#636D66] truncate">
                          at {restaurant.name} · {dish.calories} kcal · {dish.proteinGrams}g protein
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[#181C19] tabular-nums shrink-0">
                        ₹{dish.price}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
