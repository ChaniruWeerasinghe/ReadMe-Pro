/**
 * Central subscription tier configuration for ReadMe.
 * Used across the frontend for UI limits and feature gating.
 */

export const TIERS = {
  free: {
    id: "free",
    name: "Free",
    priceMonthly: 0,
    maxContentLength: 25000,
    maxNotes: 25,
    maxCollections: 3,
    features: {
      customSlugs: false,
      pdfExport: false,
      bulkZipExport: false,
      customOgMeta: false,
    },
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceMonthly: 6,
    maxContentLength: 250000,
    maxNotes: Infinity,
    maxCollections: Infinity,
    features: {
      customSlugs: true,
      pdfExport: true,
      bulkZipExport: false,
      customOgMeta: true,
    },
  },
  team: {
    id: "team",
    name: "Team",
    priceMonthly: 15,
    maxContentLength: 500000,
    maxNotes: Infinity,
    maxCollections: Infinity,
    features: {
      customSlugs: true,
      pdfExport: true,
      bulkZipExport: true,
      customOgMeta: true,
    },
  },
};

export const DEFAULT_TIER = "free";

/**
 * Safely returns the tier config for a given plan ID.
 * Falls back to the free tier if the plan is missing or unknown.
 */
export function getTierConfig(planId) {
  return TIERS[planId] || TIERS[DEFAULT_TIER];
}
