/**
 * Tier 2 Google Maps Platform quota exhaustion detection for async SDK promises and REST payloads.
 * Avoids false positives on normal empty results (e.g. ZERO_RESULTS or NOT_FOUND).
 */
export function isMapsQuotaError(err: unknown): boolean {
  if (!err) return false;
  const anyErr = err as Record<string, unknown>;
  const status = typeof anyErr.status === 'string' ? anyErr.status : '';
  const code = typeof anyErr.code === 'string' || typeof anyErr.code === 'number' ? String(anyErr.code) : '';
  const message =
    err instanceof Error
      ? err.message
      : typeof anyErr.message === 'string'
        ? anyErr.message
        : String(err);

  const combined = `${status} ${code} ${message}`.toUpperCase();
  return (
    combined.includes('OVER_QUERY_LIMIT') ||
    combined.includes('RESOURCE_EXHAUSTED') ||
    combined.includes('OVERQUOTAMAPERROR') ||
    combined.includes('QUOTAEXCEEDEDERROR') ||
    combined.includes('QUOTA') ||
    code === '429'
  );
}

export function notifyMapsQuotaIfExceeded(err: unknown): boolean {
  if (isMapsQuotaError(err)) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    return true;
  }
  return false;
}
