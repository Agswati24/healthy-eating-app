export type DiningMode = 'delivery' | 'dining' | 'cafes';

export interface CustomizationChoice {
  id: string;
  label: string;
  priceDelta: number;
}

export interface CustomizationGroup {
  id: string;
  title: string;
  required?: boolean;
  maxSelect: number;
  choices: CustomizationChoice[];
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  isVeg: boolean;
  calories: number;
  proteinGrams: number;
  isBestseller?: boolean;
  image: string;
  customizations?: CustomizationGroup[];
}

export interface Restaurant {
  id: string;
  name: string;
  cuisines: string[];
  primaryCategory: string;
  modes: DiningMode[];
  collectionIds: string[];
  locality: string;
  address: string;
  rating: number;
  reviewCount: string;
  deliveryMinutes: number;
  costForTwo: number;
  isPureVeg: boolean;
  isHighProtein: boolean;
  offerText?: string;
  nutritionSummary: string;
  openHours: string;
  heroImage: string;
  galleryImages: string[];
  menu: MenuItem[];
}

export interface CollectionItem {
  id: string;
  title: string;
  subtitle: string;
  placeCount: number;
  image: string;
}

export interface LocalityItem {
  name: string;
  places: number;
}

export interface CityConfig {
  id: string;
  name: string;
  neighborhoodLabel: string;
  localities: LocalityItem[];
}

export interface CartEntry {
  key: string;
  restaurantId: string;
  restaurantName: string;
  item: MenuItem;
  selectedOptions: CustomizationChoice[];
  unitPrice: number;
  quantity: number;
}

export interface PromoCode {
  code: string;
  label: string;
  minSubtotal: number;
  discountType: 'percent' | 'flat';
  value: number;
  maxDiscount?: number;
}

export interface ConfirmedOrder {
  orderNumber: string;
  restaurantName: string;
  items: CartEntry[];
  subtotal: number;
  deliveryFee: number;
  taxes: number;
  discount: number;
  total: number;
  paymentMethod: 'upi_card' | 'cod';
  customerName: string;
  phone: string;
  address: string;
  estimatedMinutes: number;
  placedAt: string;
  stageIndex: number;
}

export interface TableReservation {
  bookingCode: string;
  restaurantId: string;
  restaurantName: string;
  dateLabel: string;
  timeSlot: string;
  guests: number;
  seating: string;
  guestName: string;
  phone: string;
  notes: string;
}
