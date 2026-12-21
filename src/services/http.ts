export class ApiError extends Error {
  constructor(
    message: string,
    readonly kind: 'network' | 'timeout' | 'http' | 'parse',
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** fetch + JSON with timeout and typed errors. */
export async function fetchJSON<T>(url: string, timeoutMs = 10_000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError';
    throw new ApiError(aborted ? 'Zeitüberschreitung' : 'Keine Verbindung', aborted ? 'timeout' : 'network');
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    throw new ApiError(`HTTP ${response.status}`, 'http', response.status);
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError('Ungültige Antwort', 'parse');
  }
}
