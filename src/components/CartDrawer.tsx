import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { CartEntry, ConfirmedOrder } from '../types';
import { PROMO_CODES } from '../data/catalog';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartEntry[];
  cityName: string;
  activeOrder: ConfirmedOrder | null;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onClearCart: () => void;
  onPlaceOrder: (order: ConfirmedOrder) => void;
  onAdvanceOrderStage: () => void;
}

const FREE_DELIVERY_THRESHOLD = 499;
const DELIVERY_STAGES = [
  'Order Confirmed',
  'Kitchen Preparing Fresh Meal',
  'Out for Delivery',
  'Delivered',
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  cart,
  cityName,
  activeOrder,
  onClose,
  onUpdateQuantity,
  onClearCart,
  onPlaceOrder,
  onAdvanceOrderStage,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string>('');
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState('');

  // Checkout details
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi_card' | 'cod'>('upi_card');
  const [checkoutError, setCheckoutError] = useState('');

  const subtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [cart]
  );

  const deliveryFee = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 40;

  const discount = useMemo(() => {
    const promo = PROMO_CODES.find((p) => p.code === appliedPromoCode);
    if (!promo || subtotal < promo.minSubtotal) return 0;
    if (promo.discountType === 'flat') return promo.value;
    const raw = Math.round((subtotal * promo.value) / 100);
    return promo.maxDiscount ? Math.min(raw, promo.maxDiscount) : raw;
  }, [appliedPromoCode, subtotal]);

  const taxes = useMemo(() => Math.round((subtotal - discount) * 0.05), [subtotal, discount]);
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee + taxes);

  if (!isOpen) return null;

  const handleApplyPromo = (codeToTry: string) => {
    const normalized = codeToTry.trim().toUpperCase();
    const found = PROMO_CODES.find((p) => p.code === normalized);
    if (!found) {
      setPromoFeedback('Invalid promo code. Try GREEN20 or FRESH100.');
      return;
    }
    if (subtotal < found.minSubtotal) {
      setPromoFeedback(`Add ₹${found.minSubtotal - subtotal} more to use ${found.code}.`);
      return;
    }
    setAppliedPromoCode(found.code);
    setPromoInput(found.code);
    setPromoFeedback(`${found.code} applied successfully.`);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || phone.trim().length < 7 || address.trim().length < 8) {
      setCheckoutError('Please complete your name, phone number, and delivery address.');
      return;
    }
    setCheckoutError('');
    const orderNumber = `HE-${Math.floor(1000 + Math.random() * 9000)}`;
    const primaryRestaurant = cart[0]?.restaurantName ?? 'Healthy Eating Kitchen';
    const order: ConfirmedOrder = {
      orderNumber,
      restaurantName: primaryRestaurant,
      items: [...cart],
      subtotal,
      deliveryFee,
      taxes,
      discount,
      total: grandTotal,
      paymentMethod,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: `${address.trim()}, ${cityName}`,
      estimatedMinutes: 26,
      placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      stageIndex: 0,
    };
    onPlaceOrder(order);
    setStep('confirmed');
  };

  const showingConfirmed = (step === 'confirmed' || cart.length === 0) && activeOrder;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Order Bag and Checkout"
    >
      {/* Backdrop click target */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      {/* Slide-Over Panel */}
      <div className="w-full max-w-[440px] bg-white h-full shadow-2xl flex flex-col border-l border-[#E4E9E5]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4E9E5] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#181C19]">
              {showingConfirmed
                ? `Order #${activeOrder.orderNumber}`
                : step === 'checkout'
                  ? 'Delivery Checkout'
                  : 'Your Healthy Bag'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag drawer"
            className="cursor-pointer p-2 rounded-lg text-[#636D66] hover:text-[#181C19] hover:bg-[#F7F9F7] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {showingConfirmed ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-[#15803D] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-bold text-[#14532D]">
                      Order #{activeOrder.orderNumber} Confirmed
                    </h3>
                    <p className="text-sm text-[#166534] mt-0.5">
                      {activeOrder.restaurantName} · Est. {activeOrder.estimatedMinutes} min
                    </p>
                  </div>
                </div>
              </div>

              {/* Delivery Progress Stages */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-[#181C19]">Order Progress</h4>
                  <span className="text-xs text-[#636D66] tabular-nums">
                    Placed at {activeOrder.placedAt}
                  </span>
                </div>
                <ol className="space-y-3">
                  {DELIVERY_STAGES.map((label, idx) => {
                    const completed = idx <= activeOrder.stageIndex;
                    return (
                      <li key={label} className="flex items-center gap-3 text-sm">
                        <span
                          className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                            completed
                              ? 'bg-[#15803D] text-white'
                              : 'bg-[#F0F2F0] text-[#636D66]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span
                          className={
                            completed
                              ? 'font-semibold text-[#181C19]'
                              : 'text-[#636D66]'
                          }
                        >
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                {activeOrder.stageIndex < DELIVERY_STAGES.length - 1 && (
                  <button
                    type="button"
                    onClick={onAdvanceOrderStage}
                    className="cursor-pointer mt-4 text-xs font-semibold text-[#15803D] hover:text-[#166534] underline underline-offset-2"
                  >
                    Simulate next delivery update
                  </button>
                )}
              </div>

              {/* Receipt Summary */}
              <div className="rounded-xl border border-[#E4E9E5] p-4 space-y-3">
                <h4 className="text-sm font-semibold text-[#181C19]">Receipt Summary</h4>
                <div className="space-y-2 text-sm">
                  {activeOrder.items.map((entry) => (
                    <div key={entry.key} className="flex justify-between gap-2 text-[#3D4540]">
                      <span className="truncate">
                        {entry.quantity} × {entry.item.name}
                      </span>
                      <span className="tabular-nums font-medium shrink-0">
                        ₹{entry.unitPrice * entry.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-[#E4E9E5] space-y-1 text-sm">
                  <div className="flex justify-between font-bold text-[#181C19] tabular-nums">
                    <span>Total Paid ({activeOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'UPI / Card'})</span>
                    <span>₹{activeOrder.total}</span>
                  </div>
                  <p className="text-xs text-[#636D66] pt-1">
                    Delivering to {activeOrder.customerName} · {activeOrder.address}
                  </p>
                </div>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-[#F0FDF4] text-[#15803D] flex items-center justify-center mb-4">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-semibold text-[#181C19] mb-1.5">
                Your bag is empty
              </h3>
              <p className="text-sm text-[#636D66] max-w-[28ch] mx-auto mb-6">
                Explore farm-to-table bowls, grilled plates, and matcha bars to build your next healthy meal.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
              >
                Browse Healthy Kitchens
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-6">
              {/* Free Delivery Threshold Notice */}
              <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-4 py-3 text-xs text-[#14532D]">
                {subtotal >= FREE_DELIVERY_THRESHOLD ? (
                  <span className="font-semibold">
                    You unlocked complimentary zero-fee delivery on this order.
                  </span>
                ) : (
                  <span className="tabular-nums">
                    Add <strong className="font-semibold">₹{FREE_DELIVERY_THRESHOLD - subtotal}</strong> more for free delivery (₹40 saved).
                  </span>
                )}
              </div>

              {/* Itemized List */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[#636D66]">
                    From {cart[0].restaurantName}
                  </span>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="cursor-pointer inline-flex items-center gap-1 text-xs font-medium text-[#636D66] hover:text-[#B91C1C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear bag
                  </button>
                </div>

                <div className="divide-y divide-[#E4E9E5] border-y border-[#E4E9E5]">
                  {cart.map((entry) => (
                    <div key={entry.key} className="py-4 flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#181C19] leading-snug">
                          {entry.item.name}
                        </p>
                        {entry.selectedOptions.length > 0 && (
                          <p className="text-xs text-[#636D66] mt-0.5">
                            {entry.selectedOptions.map((o) => o.label).join(', ')}
                          </p>
                        )}
                        <p className="text-xs text-[#636D66] tabular-nums mt-1">
                          ₹{entry.unitPrice} each · {entry.item.calories * entry.quantity} kcal
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <div className="inline-flex items-center rounded-lg border border-[#15803D] bg-[#F0FDF4]">
                          <button
                            type="button"
                            aria-label={`Decrease ${entry.item.name}`}
                            onClick={() => onUpdateQuantity(entry.key, -1)}
                            className="cursor-pointer h-8 w-8 flex items-center justify-center text-[#15803D] hover:bg-[#DCFCE7] rounded-l-lg"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-[#14532D] tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${entry.item.name}`}
                            onClick={() => onUpdateQuantity(entry.key, 1)}
                            className="cursor-pointer h-8 w-8 flex items-center justify-center text-[#15803D] hover:bg-[#DCFCE7] rounded-r-lg"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[#181C19] tabular-nums">
                          ₹{entry.unitPrice * entry.quantity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Promo Codes */}
              <div className="space-y-2.5">
                <label htmlFor="promo-input" className="flex items-center gap-1.5 text-xs font-semibold text-[#181C19]">
                  <Tag className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                  Apply Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter GREEN20 or FRESH100"
                    className="flex-1 h-10 px-3 rounded-lg border border-[#E4E9E5] text-sm uppercase placeholder:normal-case focus:border-[#15803D] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyPromo(promoInput)}
                    className="cursor-pointer px-4 h-10 rounded-lg border border-[#15803D] text-[#15803D] hover:bg-[#F0FDF4] text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Apply
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {PROMO_CODES.map((p) => (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => handleApplyPromo(p.code)}
                      className={`cursor-pointer px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                        appliedPromoCode === p.code
                          ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                          : 'border-[#E4E9E5] text-[#4A524C] hover:border-[#15803D]/50'
                      }`}
                    >
                      {p.code}
                    </button>
                  ))}
                </div>
                {promoFeedback && (
                  <p className="text-xs font-medium text-[#15803D]">{promoFeedback}</p>
                )}
              </div>

              {/* Bill Summary */}
              <div className="rounded-xl bg-[#F7F9F7] border border-[#E4E9E5] p-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#4A524C] tabular-nums">
                  <span>Item Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-[#4A524C] tabular-nums">
                  <span>Delivery Partner Fee</span>
                  <span className={deliveryFee === 0 ? 'text-[#15803D] font-semibold' : ''}>
                    {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#15803D] font-medium tabular-nums">
                    <span>Promo Discount ({appliedPromoCode})</span>
                    <span>−₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#4A524C] tabular-nums">
                  <span>Taxes &amp; Packaging (5%)</span>
                  <span>₹{taxes}</span>
                </div>
                <div className="pt-2.5 border-t border-[#E4E9E5] flex justify-between text-base font-bold text-[#181C19] tabular-nums">
                  <span>To Pay</span>
                  <span>₹{grandTotal}</span>
                </div>
              </div>
            </div>
          ) : (
            /* Checkout Verification Form */
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="cursor-pointer text-xs font-semibold text-[#15803D] hover:text-[#166534]"
              >
                ← Edit items in bag
              </button>

              <div>
                <label htmlFor="checkout-name" className="block text-sm font-medium text-[#181C19] mb-1">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E4E9E5] text-sm focus:border-[#15803D] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-sm font-medium text-[#181C19] mb-1">
                  Mobile Number
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E4E9E5] text-sm focus:border-[#15803D] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-sm font-medium text-[#181C19] mb-1">
                  Delivery Address ({cityName})
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat / House No., Street, Landmark"
                  className="w-full p-3.5 rounded-xl border border-[#E4E9E5] text-sm focus:border-[#15803D] focus:outline-none resize-none"
                />
              </div>

              <div>
                <p className="text-sm font-medium text-[#181C19] mb-2">Payment Method</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi_card')}
                    className={`cursor-pointer py-3 px-3 rounded-xl border text-sm font-medium transition-colors ${
                      paymentMethod === 'upi_card'
                        ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D] font-semibold'
                        : 'border-[#E4E9E5] text-[#3D4540] hover:bg-[#F7F9F7]'
                    }`}
                  >
                    UPI / Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`cursor-pointer py-3 px-3 rounded-xl border text-sm font-medium transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D] font-semibold'
                        : 'border-[#E4E9E5] text-[#3D4540] hover:bg-[#F7F9F7]'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-[#F7F9F7] border border-[#E4E9E5] p-4 flex items-center justify-between text-sm">
                <span className="font-medium text-[#4A524C]">Total Payable</span>
                <span className="text-lg font-bold text-[#181C19] tabular-nums">₹{grandTotal}</span>
              </div>

              {checkoutError && (
                <p className="text-sm font-medium text-[#B91C1C]" role="alert">
                  {checkoutError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Sticky Footer CTA */}
        {!showingConfirmed && cart.length > 0 && (
          <div className="px-6 py-4 border-t border-[#E4E9E5] bg-white">
            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="cursor-pointer w-full py-3.5 px-5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold flex items-center justify-between transition-colors"
              >
                <span>Proceed to Checkout</span>
                <span className="tabular-nums">₹{grandTotal}</span>
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="cursor-pointer w-full py-3.5 px-5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors tabular-nums"
              >
                Place Order · ₹{grandTotal}
              </button>
            )}
          </div>
        )}

        {showingConfirmed && (
          <div className="px-6 py-4 border-t border-[#E4E9E5] bg-white">
            <button
              type="button"
              onClick={() => {
                setStep('bag');
                onClose();
              }}
              className="cursor-pointer w-full py-3 px-5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
            >
              Continue Exploring
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
