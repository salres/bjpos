## Packages
framer-motion | Smooth layout transitions and entry animations
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility for merging Tailwind CSS classes safely

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  display: ["var(--font-display)"],
  body: ["var(--font-sans)"],
}
API expects multipart/form-data for CSV upload at /api/products/import
Prices are handled in cents (divide by 100 for display)
