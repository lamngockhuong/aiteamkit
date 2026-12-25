// One name per API, so requests are counted per API and nothing a URL carried is written down.
//
//   /api/v1/orders/8841/items?page=2&token=x   api/v1/orders/{id}/items?page&token
//
// Ids in the path become {id}; every parameter value is dropped, its name kept. With words, the path
// segments the project's own route declarations hold, any other segment becomes {id} too, which is
// the only way a customer or user name used as a path segment is recognised: without words a segment
// is judged by its shape alone, and a plain word is kept.
//
// The function is also sent into the page as text by collect.mjs, so it uses nothing outside itself.
export function apiName(url, pageUrl, words) {
  const allowed = words && words.length ? new Set(words) : null
  // A lower-case word, camelCase or kebab-case, dots between words as in an RPC name
  const plain = (s) =>
    s.length <= 48 &&
    /^_?[a-z]{1,20}([A-Z][a-z]{1,20})*([-_.][a-z]{1,20}([A-Z][a-z]{1,20})*){0,5}$/.test(s) &&
    !/^[a-f]{8,}$/.test(s) &&
    !/[bcdfghjklmnpqrstvwxz]{6,}/i.test(s)
  const fold = (s) => {
    if (allowed) return allowed.has(s) ? s : '{id}'
    return /^v\d{1,2}$/.test(s) || plain(s) ? s : '{id}'
  }
  const u = new URL(url, pageUrl)
  const path = u.pathname.split('/').filter(Boolean).map(fold).join('/')
  const params = [...new Set([...u.searchParams.keys()].map((k) => (/^_+$/.test(k) || plain(k) ? k : '{id}')))].sort()
  const host = u.origin === new URL(pageUrl).origin ? '' : `//${u.host.split('.').map((l) => (/^[a-z-]{1,24}(:\d+)?$/.test(l) || /^\d{1,3}(:\d+)?$/.test(l) ? l : '{id}')).join('.')}/`
  return (host + path || '/') + (params.length ? `?${params.join('&')}` : '')
}
