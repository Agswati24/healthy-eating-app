import React from 'react';
import { ArrowRight, ChevronRight, SlidersHorizontal, Star, X } from 'lucide-react';
import { SafeImage } from './SafeImage';
import {
  CityConfig,
  CollectionItem,
  DiningMode,
  Restaurant,
} from '../types';
import { CUISINE_FILTERS, IMAGES } from '../data/catalog';

interface LandingSectionsProps {
  selectedCity: CityConfig;
  activeMode: DiningMode;
  onSelectMode: (mode: DiningMode) => void;
  collections: CollectionItem[];
  activeCollectionId: string | null;
  onSelectCollection: (collectionId: string | null) => void;
  activeLocality: string | null;
  onSelectLocality: (locality: string | null) => void;
  selectedCuisine: string;
  onSelectCuisine: (cuisine: string) => void;
  onlyHighRated: boolean;
  onToggleHighRated: () => void;
  onlyPureVeg: boolean;
  onTogglePureVeg: () => void;
  onlyHighProtein: boolean;
  onToggleHighProtein: () => void;
  onlyFastDelivery: boolean;
  onToggleFastDelivery: () => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  filteredRestaurants: Restaurant[];
  searchQuery: string;
  onClearAllFilters: () => void;
  onSelectRestaurant: (restaurant: Restaurant) => void;
}

const EXPERIENCE_CARDS: Array<{
  mode: DiningMode;
  title: string;
  description: string;
  image: string;
}> = [
  {
    mode: 'delivery',
    title: 'Order Online',
    description: 'Fresh grain bowls, salads, and macro-balanced meals delivered to your door',
    image: IMAGES.mediterraneanBowl,
  },
  {
    mode: 'dining',
    title: 'Dining Out',
    description: 'Reserve tables at farm-to-table kitchens and sunlit garden rooftops',
    image: IMAGES.rooftopBistro,
  },
  {
    mode: 'cafes',
    title: 'Matcha & Superfood Cafes',
    description: 'Discover ceremonial green tea bars, cold-pressed tonics, and organic bakeries',
    image: IMAGES.matchaSmoothie,
  },
];

export const LandingSections: React.FC<LandingSectionsProps> = ({
  selectedCity,
  activeMode,
  onSelectMode,
  collections,
  activeCollectionId,
  onSelectCollection,
  activeLocality,
  onSelectLocality,
  selectedCuisine,
  onSelectCuisine,
  onlyHighRated,
  onToggleHighRated,
  onlyPureVeg,
  onTogglePureVeg,
  onlyHighProtein,
  onToggleHighProtein,
  onlyFastDelivery,
  onToggleFastDelivery,
  sortBy,
  onSortChange,
  filteredRestaurants,
  searchQuery,
  onClearAllFilters,
  onSelectRestaurant,
}) => {
  const activeCollection = collections.find((c) => c.id === activeCollectionId);
  const hasActiveFilters =
    Boolean(activeCollectionId) ||
    Boolean(activeLocality) ||
    selectedCuisine !== 'All' ||
    onlyHighRated ||
    onlyPureVeg ||
    onlyHighProtein ||
    onlyFastDelivery ||
    Boolean(searchQuery.trim());

  const modeTitleMap: Record<DiningMode, string> = {
    delivery: `Healthy delivery kitchens in ${selectedCity.name}`,
    dining: `Farm-to-table dining in ${selectedCity.name}`,
    cafes: `Matcha & superfood cafes in ${selectedCity.name}`,
  };

  const catalogHeading = activeCollection
    ? activeCollection.title
    : activeLocality
      ? `Healthy kitchens in ${activeLocality}`
      : modeTitleMap[activeMode];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
      {/* Section 1: Signature Zomato 3-Card Experience Triad */}
      <section aria-label="Dining experiences" className="pt-10 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {EXPERIENCE_CARDS.map((card) => {
            const isSelected = activeMode === card.mode && !activeCollectionId;
            return (
              <button
                key={card.mode}
                type="button"
                onClick={() => {
                  onSelectMode(card.mode);
                  onSelectCollection(null);
                  const el = document.getElementById('restaurant-catalog');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`cursor-pointer group text-left rounded-2xl overflow-hidden bg-white border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                  isSelected
                    ? 'border-[#15803D] ring-1 ring-[#15803D]/20'
                    : 'border-[#E4E9E5]'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F7F9F7]">
                  <SafeImage
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackTitle={card.title}
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h2 className="text-lg font-semibold text-[#181C19] group-hover:text-[#15803D] transition-colors">
                      {card.title}
                    </h2>
                    <ArrowRight
                      className="h-4 w-4 text-[#15803D] opacity-70 group-hover:translate-x-0.5 transition-transform shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm text-[#636D66] leading-relaxed line-clamp-2">
                    {card.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: Curated Collections (Zomato Signature Row) */}
      <section id="collections-section" className="py-10 border-t border-[#E4E9E5]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-[30px] font-semibold tracking-tight text-[#181C19]">
              Collections
            </h2>
            <p className="text-[15px] text-[#636D66] mt-1">
              Explore curated lists of top wholesome restaurants, organic cafes, and clean kitchens in {selectedCity.name}.
            </p>
          </div>
          {activeCollectionId && (
            <button
              type="button"
              onClick={() => onSelectCollection(null)}
              className="cursor-pointer inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#166534] whitespace-nowrap shrink-0"
            >
              <span>View all kitchens</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {collections.map((collection) => {
            const isSelected = activeCollectionId === collection.id;
            return (
              <button
                key={collection.id}
                type="button"
                onClick={() => {
                  onSelectCollection(isSelected ? null : collection.id);
                  const el = document.getElementById('restaurant-catalog');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`cursor-pointer group relative aspect-[4/3] sm:aspect-[3/4] rounded-2xl overflow-hidden text-left transition-transform duration-200 hover:-translate-y-0.5 ${
                  isSelected ? 'ring-2 ring-[#15803D] ring-offset-2' : ''
                }`}
              >
                <SafeImage
                  src={collection.image}
                  alt={collection.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  fallbackTitle={collection.title}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <h3 className="text-lg font-semibold leading-snug mb-1">
                    {collection.title}
                  </h3>
                  <p className="text-xs text-white/85 line-clamp-2 mb-2">
                    {collection.subtitle}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#BBF7D0] tabular-nums">
                    {collection.placeCount} Places
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Main Restaurant Discovery Catalog */}
      <section id="restaurant-catalog" className="py-12 border-t border-[#E4E9E5] scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-[30px] font-semibold tracking-tight text-[#181C19]">
              {catalogHeading}
            </h2>
            <p className="text-sm text-[#636D66] mt-1 tabular-nums">
              Showing {filteredRestaurants.length}{' '}
              {filteredRestaurants.length === 1 ? 'kitchen' : 'kitchens'} · Verified nutrition &amp; fresh sourcing
            </p>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="sort-select" className="text-xs font-medium text-[#636D66] whitespace-nowrap">
              Sort by
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="cursor-pointer h-10 px-3.5 rounded-lg border border-[#E4E9E5] bg-white text-sm font-medium text-[#181C19] focus:border-[#15803D] focus:outline-none"
            >
              <option value="relevance">Relevance</option>
              <option value="rating">Rating: High to Low</option>
              <option value="delivery">Delivery Time</option>
              <option value="cost-asc">Cost: Low to High</option>
              <option value="cost-desc">Cost: High to Low</option>
            </select>
          </div>
        </div>

        {/* Interactive Filter Controls Bar */}
        <div className="space-y-3 mb-8">
          {/* Cuisine Filter Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CUISINE_FILTERS.map((cuisine) => {
              const active = selectedCuisine === cuisine;
              return (
                <button
                  key={cuisine}
                  type="button"
                  onClick={() => onSelectCuisine(cuisine)}
                  className={`cursor-pointer px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-[#15803D] text-white border-[#15803D]'
                      : 'bg-white text-[#3D4540] border-[#E4E9E5] hover:border-[#15803D]/50 hover:text-[#15803D]'
                  }`}
                >
                  {cuisine}
                </button>
              );
            })}
          </div>

          {/* Secondary Attribute Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#636D66] mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Filters
            </span>

            <button
              type="button"
              onClick={onToggleHighRated}
              className={`cursor-pointer px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                onlyHighRated
                  ? 'bg-[#F0FDF4] border-[#15803D] text-[#15803D]'
                  : 'bg-white border-[#E4E9E5] text-[#3D4540] hover:bg-[#F7F9F7]'
              }`}
            >
              Rating 4.7+
            </button>

            <button
              type="button"
              onClick={onTogglePureVeg}
              className={`cursor-pointer px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                onlyPureVeg
                  ? 'bg-[#F0FDF4] border-[#15803D] text-[#15803D]'
                  : 'bg-white border-[#E4E9E5] text-[#3D4540] hover:bg-[#F7F9F7]'
              }`}
            >
              Pure Veg
            </button>

            <button
              type="button"
              onClick={onToggleHighProtein}
              className={`cursor-pointer px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                onlyHighProtein
                  ? 'bg-[#F0FDF4] border-[#15803D] text-[#15803D]'
                  : 'bg-white border-[#E4E9E5] text-[#3D4540] hover:bg-[#F7F9F7]'
              }`}
            >
              High Protein
            </button>

            <button
              type="button"
              onClick={onToggleFastDelivery}
              className={`cursor-pointer px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                onlyFastDelivery
                  ? 'bg-[#F0FDF4] border-[#15803D] text-[#15803D]'
                  : 'bg-white border-[#E4E9E5] text-[#3D4540] hover:bg-[#F7F9F7]'
              }`}
            >
              Under 25 min
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearAllFilters}
                className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 min-h-[40px] text-xs font-semibold text-[#15803D] hover:text-[#166534] whitespace-nowrap shrink-0"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Reset all
              </button>
            )}
          </div>
        </div>

        {/* Uniform 3-Column Restaurant Grid */}
        {filteredRestaurants.length === 0 ? (
          <div className="rounded-2xl border border-[#E4E9E5] bg-[#F7F9F7] px-6 py-14 text-center">
            <h3 className="text-lg font-semibold text-[#181C19] mb-2">
              No healthy kitchens match these filters
            </h3>
            <p className="text-sm text-[#636D66] max-w-md mx-auto mb-6">
              Try broadening your cuisine selection, switching areas, or resetting the active filters to view all kitchens in {selectedCity.name}.
            </p>
            <button
              type="button"
              onClick={onClearAllFilters}
              className="cursor-pointer px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredRestaurants.map((restaurant) => (
              <article
                key={restaurant.id}
                onClick={() => onSelectRestaurant(restaurant)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRestaurant(restaurant);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Open menu for ${restaurant.name}`}
                className="cursor-pointer group rounded-2xl bg-white border border-[#E4E9E5] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {/* 4:3 Editorial Photo Area (~68% of card visual weight) */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7F9F7]">
                  <SafeImage
                    src={restaurant.heroImage}
                    alt={`${restaurant.name} signature dish`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackTitle={restaurant.name}
                  />
                  {restaurant.offerText && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pt-6 pb-3">
                      <span className="text-xs font-semibold text-white tracking-wide">
                        {restaurant.offerText}
                      </span>
                    </div>
                  )}
                </div>

                {/* Clean Unboxed Card Body (Zero Static Pill Clusters) */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <h3 className="text-[17px] font-semibold text-[#181C19] group-hover:text-[#15803D] transition-colors leading-snug truncate">
                      {restaurant.name}
                    </h3>
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#15803D] text-white text-xs font-semibold tabular-nums shrink-0">
                      <span>{restaurant.rating.toFixed(1)}</span>
                      <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Unboxed Metadata Row 1 */}
                  <div className="flex items-center justify-between gap-2 text-[13px] text-[#4A524C] mb-2">
                    <span className="truncate">{restaurant.cuisines.join(', ')}</span>
                    <span className="tabular-nums whitespace-nowrap shrink-0 font-medium text-[#181C19]">
                      ₹{restaurant.costForTwo} for two
                    </span>
                  </div>

                  {/* Hairline Separator + Quiet Unboxed Metadata Row 2 */}
                  <div className="pt-2.5 border-t border-[#E4E9E5] flex items-center justify-between gap-2 text-xs text-[#636D66]">
                    <span className="truncate">{restaurant.nutritionSummary}</span>
                    <span className="tabular-nums whitespace-nowrap shrink-0 font-medium text-[#3D4540]">
                      {restaurant.deliveryMinutes} min
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 4: Popular Localities in Selected City (Classic Zomato Landing Feature) */}
      <section id="localities-section" className="py-12 border-t border-[#E4E9E5] scroll-mt-20">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-[30px] font-semibold tracking-tight text-[#181C19]">
            Popular localities in and around {selectedCity.name}
          </h2>
          <p className="text-[15px] text-[#636D66] mt-1">
            Select a neighborhood to explore nearby farm-to-table kitchens and wholesome delivery spots.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {selectedCity.localities.map((loc) => {
            const isActive = activeLocality === loc.name;
            return (
              <button
                key={loc.name}
                type="button"
                onClick={() => {
                  onSelectLocality(isActive ? null : loc.name);
                  const el = document.getElementById('restaurant-catalog');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`cursor-pointer group px-5 py-4 rounded-xl border bg-white flex items-center justify-between gap-4 text-left transition-all duration-150 hover:shadow-md ${
                  isActive
                    ? 'border-[#15803D] bg-[#F0FDF4]'
                    : 'border-[#E4E9E5] hover:border-[#15803D]/50'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-base font-medium text-[#181C19] group-hover:text-[#15803D] transition-colors truncate">
                    {loc.name}
                  </p>
                  <p className="text-sm text-[#636D66] tabular-nums mt-0.5">
                    {loc.places} healthy places
                  </p>
                </div>
                <ChevronRight
                  className="h-4 w-4 text-[#636D66] group-hover:text-[#15803D] group-hover:translate-x-0.5 transition-all shrink-0"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
