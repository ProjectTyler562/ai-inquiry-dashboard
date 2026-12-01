/**
 * Facts about the business that AI reply drafts may use.
 * Claude is told to rely only on these, so it doesn't invent prices or policies.
 * Change them to match a real business.
 */
export const BUSINESS = {
  name: "Maple Street Bakery",
  ownerName: "Sam",
  facts: [
    "A small neighbourhood bakery selling bread, pastries and celebration cakes.",
    "Open Tuesday to Saturday, 7am to 4pm. Closed Sunday and Monday.",
    "Custom cakes need at least 5 days' notice and a 50% deposit.",
    "Allergen information is available for every product; the kitchen handles nuts, so nothing is guaranteed nut-free.",
    "Refunds for mistakes on our side go back to the original payment method within 5 working days.",
  ],
} as const;
