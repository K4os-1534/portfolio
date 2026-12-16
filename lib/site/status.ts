export const failures = {
  404: {
    badge: "404 · No such record",
    title: "This page slipped off the desk.",
    description: "The link may be old, or the page has moved. The portfolio itself is intact.",
  },
  500: {
    badge: "500 · Portfolio unavailable",
    title: "The portfolio needs a moment.",
    description: "The requested records could not be loaded. Try again or return to the homepage.",
  },
} as const;
