import type { Country, Coupon, CustomerTier, Pricing, Product, ShippingMethod } from './types.js';

/**
 * All money is integer euro cents. No floating-point money, no Decimal library:
 * every rounding step is explicit integer half-even rounding, so results are
 * bit-identical on every runtime.
 */
export const PRICING_RULES = {
  volumeDiscountMinQuantity: 10,
  volumeDiscountBasisPoints: 500,
  goldTierDiscountBasisPoints: 300,
  standardShippingCents: 499,
  expressShippingCents: 1_499,
  freeStandardShippingThresholdCents: 10_000,
  includedWeightGrams: 5_000,
  surchargePerStartedKgCents: 150,
} as const;

export const TAX_RATES_BASIS_POINTS: Readonly<Record<Country, number>> = {
  AT: 2_000,
  BE: 2_100,
  DE: 1_900,
  ES: 2_100,
  FR: 2_000,
  IT: 2_200,
  NL: 2_100,
  PL: 2_300,
  SE: 2_500,
  US: 0,
};

const BASIS_POINTS = 10_000;

/** Banker's rounding of numerator / denominator for non-negative safe integers. */
export function roundHalfEven(numerator: number, denominator: number): number {
  let quotient = Math.floor(numerator / denominator);
  // Guard against floating-point division landing on the wrong side of an integer.
  if (quotient * denominator > numerator) quotient -= 1;
  else if ((quotient + 1) * denominator <= numerator) quotient += 1;
  const twiceRemainder = (numerator - quotient * denominator) * 2;
  if (twiceRemainder > denominator) return quotient + 1;
  if (twiceRemainder < denominator) return quotient;
  return quotient % 2 === 0 ? quotient : quotient + 1;
}

export interface PricingLine {
  product: Product;
  quantity: number;
}

export interface PricingInput {
  lines: readonly PricingLine[];
  tier: CustomerTier;
  coupon: Coupon | null;
  shippingMethod: ShippingMethod;
  country: Country;
}

/**
 * Pricing pipeline (order matters):
 * 1. subtotal = Σ unit price × quantity
 * 2. volume discount: 5% of every line with quantity ≥ 10
 * 3. gold tier discount: 3% of (subtotal − volume discount)
 * 4. coupon: percent of the remaining amount, or a fixed amount capped at it
 * 5. shipping: express 14.99 / standard 4.99 (free from 100.00 merchandise), +1.50 per started kg above 5 kg,
 *    everything waived by a free-shipping coupon
 * 6. VAT on (merchandise + shipping) using the destination country rate
 */
export function calculatePricing(input: PricingInput): Pricing {
  const rules = PRICING_RULES;
  let subtotal = 0;
  let volumeDiscount = 0;
  let weightGrams = 0;

  for (const { product, quantity } of input.lines) {
    const lineTotal = product.priceCents * quantity;
    subtotal += lineTotal;
    weightGrams += product.weightGrams * quantity;
    if (quantity >= rules.volumeDiscountMinQuantity) {
      volumeDiscount += roundHalfEven(lineTotal * rules.volumeDiscountBasisPoints, BASIS_POINTS);
    }
  }

  const afterVolume = subtotal - volumeDiscount;
  const tierDiscount =
    input.tier === 'gold' ? roundHalfEven(afterVolume * rules.goldTierDiscountBasisPoints, BASIS_POINTS) : 0;
  const afterTier = afterVolume - tierDiscount;

  const coupon = input.coupon;
  let couponDiscount = 0;
  if (coupon?.kind === 'percent') couponDiscount = roundHalfEven(afterTier * coupon.value * 100, BASIS_POINTS);
  else if (coupon?.kind === 'fixed') couponDiscount = Math.min(coupon.value, afterTier);

  const discount = volumeDiscount + tierDiscount + couponDiscount;
  const merchandise = subtotal - discount;

  let shipping = 0;
  if (coupon?.kind !== 'free_shipping') {
    const base =
      input.shippingMethod === 'express'
        ? rules.expressShippingCents
        : merchandise >= rules.freeStandardShippingThresholdCents
          ? 0
          : rules.standardShippingCents;
    const extraGrams = weightGrams - rules.includedWeightGrams;
    const surcharge = extraGrams > 0 ? Math.ceil(extraGrams / 1_000) * rules.surchargePerStartedKgCents : 0;
    shipping = base + surcharge;
  }

  const taxRate = TAX_RATES_BASIS_POINTS[input.country];
  const tax = roundHalfEven((merchandise + shipping) * taxRate, BASIS_POINTS);

  return {
    subtotalCents: subtotal,
    volumeDiscountCents: volumeDiscount,
    tierDiscountCents: tierDiscount,
    couponDiscountCents: couponDiscount,
    discountCents: discount,
    shippingCents: shipping,
    taxRateBasisPoints: taxRate,
    taxCents: tax,
    totalCents: merchandise + shipping + tax,
  };
}
