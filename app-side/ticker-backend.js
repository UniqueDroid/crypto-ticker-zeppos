// Side Service backend: fetches prices from CoinGecko (no API key needed)
// and trims the response to symbol/price pairs. The coins to show are a
// comma-separated list in Settings (e.g. "bitcoin,ethereum,solana").
// The display currency (usd / eur / ...) is also configured in Settings.
import { ERR_NO_CONFIG, ERR_NETWORK, ERR_TIMEOUT } from '../shared/protocol'

const REQUEST_TIMEOUT_MS = 8000
const BASE = 'https://api.coingecko.com/api/v3/simple/price'

function fetchWithTimeout(url, options) {
  return Promise.race([
    fetch(Object.assign({ url }, options)),
    new Promise((_resolve, reject) => setTimeout(() => reject(new Error('timeout')), REQUEST_TIMEOUT_MS)),
  ])
}

const CURRENCY_SYMBOL = { usd: '$', eur: '€', gbp: '£', jpy: '¥' }

export async function getPrices() {
  const coins = (settings.settingsStorage.getItem('coins') || '').trim()
  if (!coins) return { error: ERR_NO_CONFIG }
  const vs = (settings.settingsStorage.getItem('currency') || 'usd').toLowerCase()
  const sym = CURRENCY_SYMBOL[vs] || (vs.toUpperCase() + ' ')

  const url = BASE + '?ids=' + encodeURIComponent(coins) +
    '&vs_currencies=' + encodeURIComponent(vs) + '&include_24hr_change=true'
  try {
    const res = await fetchWithTimeout(url, { method: 'GET' })
    if (res.status >= 400) return { error: ERR_NETWORK }
    const json = typeof res.body === 'string' ? JSON.parse(res.body) : res.body

    const rows = coins.split(',').map((id) => id.trim()).filter(Boolean).map((id) => {
      const entry = json[id]
      const price = entry && entry[vs] != null ? entry[vs] : 'n/a'
      const change = entry && entry[vs + '_24h_change'] != null ? entry[vs + '_24h_change'] : null
      const priceStr = typeof price === 'number' ? sym + price.toLocaleString() : price
      const changeStr = change != null ? (change >= 0 ? '+' : '') + change.toFixed(1) + '%' : ''
      return { symbol: id, price: priceStr, change: changeStr }
    })
    return { data: rows }
  } catch (e) {
    if (e && e.message === 'timeout') return { error: ERR_TIMEOUT }
    return { error: ERR_NETWORK }
  }
}
