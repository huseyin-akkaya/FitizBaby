// Older Android WebViews support AbortController but lack AbortSignal.any/timeout.
export async function timedJson(url, options, timeoutMs) {
  const {signal} = options;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) throw new DOMException('İstek iptal edildi.', 'AbortError');
  signal?.addEventListener('abort', cancel, {once:true});
  const timer = setTimeout(cancel, timeoutMs);
  try {
    const response = await fetch(url, {...options, signal:controller.signal});
    const result = response.status === 204 ? {} : await response.json().catch(() => ({}));
    if (controller.signal.aborted) throw new DOMException('İstek iptal edildi.', 'AbortError');
    return {response, result};
  } catch (error) {
    if (controller.signal.aborted && !signal?.aborted) {
      throw new DOMException('İstek zaman aşımına uğradı.', 'TimeoutError');
    }
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
