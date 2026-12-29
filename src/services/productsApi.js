import {timedJson} from './timedJson.js';

export async function productsRequest(accountId, path = '', method = 'GET', data, signal) {
  let response, result;
  try {
    ({response, result} = await timedJson('/api/v1/products' + path, {
      method, credentials: 'same-origin', cache: 'no-store',
      headers: { 'X-FitizBaby-Account': accountId, ...(data === undefined ? {} : { 'Content-Type': 'application/json' }) },
      body: data === undefined ? undefined : JSON.stringify(data),
      signal,
    }, 20000));
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(method === 'GET' ? 'Özel ürünlerin yüklenemedi.' : 'İşlemin sonucunu kontrol etmek için listeyi yenile.', { cause: error });
  }
  if (!response.ok) throw new Error(result.error?.message || 'Ürün işlemi tamamlanamadı. Yeniden dene.');
  if (result.userId !== accountId) throw new Error('Ürün yanıtı etkin hesapla eşleşmedi. Sayfayı yenile.');
  return result;
}
