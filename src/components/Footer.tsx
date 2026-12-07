import React from 'react';
import { BrandLogo } from './BrandLogo';
import { CityConfig } from '../types';

interface FooterProps {
  cities: CityConfig[];
  selectedCity: CityConfig;
  onSelectCity: (city: CityConfig) => void;
  onSelectNavSection: (section: 'delivery' | 'dining' | 'collections' | 'localities') => void;
}

export const Footer: React.FC<FooterProps> = ({
  cities,
  selectedCity,
  onSelectCity,
  onSelectNavSection,
}) => {
  return (
    <footer className="bg-[#F7F9F7] border-t border-[#E4E9E5] mt-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#E4E9E5]">
          <BrandLogo variant="footer" />
          <p className="text-sm text-[#636D66] max-w-md">
            Curating clean, farm-to-table restaurants, high-protein kitchens, and organic cafes across India&apos;s top dining cities.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 py-8 text-sm">
          <div>
            <h3 className="font-semibold text-[#181C19] mb-3">Explore</h3>
            <ul className="space-y-2 text-[#4A524C]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNavSection('delivery')}
                  className="cursor-pointer hover:text-[#15803D] transition-colors"
                >
                  Order Online
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNavSection('dining')}
                  className="cursor-pointer hover:text-[#15803D] transition-colors"
                >
                  Dining Out &amp; Table Booking
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNavSection('collections')}
                  className="cursor-pointer hover:text-[#15803D] transition-colors"
                >
                  Curated Collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNavSection('localities')}
                  className="cursor-pointer hover:text-[#15803D] transition-colors"
                >
                  Popular Localities
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#181C19] mb-3">Cities We Serve</h3>
            <ul className="space-y-2 text-[#4A524C]">
              {cities.map((city) => (
                <li key={city.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCity(city);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`cursor-pointer transition-colors ${
                      city.id === selectedCity.id
                        ? 'font-semibold text-[#15803D]'
                        : 'hover:text-[#15803D]'
                    }`}
                  >
                    {city.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#181C19] mb-3">Healthy Standards</h3>
            <ul className="space-y-2 text-[#4A524C]">
              <li>Verified macro &amp; calorie transparency</li>
              <li>Zero artificial preservatives policy</li>
              <li>Cold-pressed oil &amp; whole-grain kitchens</li>
              <li>Sustainable compostable delivery packaging</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E4E9E5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#636D66]">
          <p>© {new Date().getFullYear()} Healthy Eating. All rights reserved.</p>
          <p>Fresh food discovery &amp; wholesome dining guide.</p>
        </div>
      </div>
    </footer>
  );
};
