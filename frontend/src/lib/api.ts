// VITE_API_URL est défini sur Netlify ; localhost sert pendant le développement.
export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");
