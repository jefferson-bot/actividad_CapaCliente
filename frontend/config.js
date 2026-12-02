const configuredApiBase = import.meta.env?.VITE_API_BASE_URL;

export const API_BASE = configuredApiBase || window.FORMACION_API_BASE_URL || 'http://localhost:3001';
