import axios from 'axios';

/** Nest sends validation failures as a list of messages; show them as one readable line. */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;
  const message: unknown = error.response?.data?.message;
  if (Array.isArray(message)) return message.join(' · ');
  return typeof message === 'string' && message ? message : fallback;
}
