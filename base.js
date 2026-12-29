'use strict'
const $ = (s) => document.querySelector(s),
  demo = !URL_BASE && !PUBLIC_KEY
const names = [
  'Banana-prata',
  'Morango',
  'Tomate',
  'Laranja',
  'Alface crespa',
  'Cenoura',
  'Uva roxa',
  'Maçã',
  'Mamão',
  'Batata',
  'Limão',
  'Brócolis',
  'Melancia',
  'Cebola',
  'Manga',
  'Pepino',
]
const cats = ['Frutas', 'Verduras', 'Legumes'],
  units = ['kg', 'un', 'bandeja', 'maço', 'pacote', '500 g', '100 g', 'caixa']
const esc = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const money = (n) => 'R$ ' + (n / 100).toFixed(2).replace('.', ','),
  date = (s) => s.split('-').reverse().join('/')
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' })
function invite(url) {
  return typeof url === 'string' &&
    /^https:\/\/chat\.whatsapp\.com\/[a-zA-Z0-9_-]{10,80}\/?(?:\?[^\s]*)?$/.test(url)
    ? url
    : ''
}
function sample() {
  let end = new Date(today() + 'T12:00Z')
  end.setUTCDate(end.getUTCDate() + 6)
  return {
    start: today(),
    end: end.toISOString().slice(0, 10),
    phone: '',
    products: names.map((name, i) => ({
      id: String(i),
      name,
      img: i,
      cat: cats[[0, 0, 2, 0, 1, 2, 0, 0, 0, 2, 0, 1, 0, 2, 0, 2][i]],
      unit: i === 1 ? 'bandeja' : [4, 11].includes(i) ? 'un' : 'kg',
      price: [399, 799, 499, 299, 249, 349, 999, 699, 549, 399, 349, 499, 249, 399, 599, 379][i],
      offer: i < 6,
      visible: true,
    })),
  }
}
const localKey = 'casa-frutas:' + location.pathname.replace(/[^/]*$/, '')
let data,
  rev = 0
async function api(path, opts = {}, token) {
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(URL_BASE) || !PUBLIC_KEY.startsWith('sb_publishable_'))
    throw Error('Revise a URL e a chave pública em config.js.')
  const res = await fetch(URL_BASE + path, {
    ...opts,
    cache: 'no-store',
    headers: {
      apikey: PUBLIC_KEY,
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...opts.headers,
    },
    signal: AbortSignal.timeout(18000),
  })
  if (!res.ok)
    throw Error(
      res.status === 401
        ? 'Sessão expirada. Entre novamente.'
        : res.status === 429
          ? 'Aguarde um minuto antes de tentar novamente.'
          : 'Não foi possível concluir. Confira os dados e a conexão.',
    )
  return res.status === 204 ? null : res.json()
}
const $$ = (s) => Array.from(document.querySelectorAll(s)),
  zone = 'America/Sao_Paulo',
  quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const icons = {
  home: 'M3 10 12 3 21 10V21H15V14H9V21H3Z',
  basket: 'M2 10h20l-3 10H5zM6 10l4-7m8 7-4-7M10 14v2m4-2v2',
  pin: 'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  tag: 'M3 3h9l10 10-9 9L3 12z M8 8h.1',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  close: 'M6 6l12 12M6 18 18 6',
  repeat: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  plus: 'M4 12h16M12 4v16',
  store: 'M4 13v8h16v-8M2 9l3-6h14l3 6q-2 6-5 1-2 5-5 0-2 5-5 0-3 5-5-1M9 21v-6h6v6',
  fly: 'M4 3h16v18H4zM8 8h8m-8 4h8m-8 4h4',
  check: 'M4 12l5 5L20 6',
  ig: 'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 7h.1',
}
function ico(n) {
  return n === 'wa'
    ? '<svg class="wa" fill="currentColor" aria-hidden="true" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>WhatsApp</title><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>'
    : '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[n] + '"/></svg>'
}
$$('[data-icon]').forEach((e) => (e.innerHTML = ico(e.dataset.icon) + e.innerHTML))
function msg(s) {
  let el = $('#notice')
  if (!el) {
    el = document.createElement('div')
    el.id = 'notice'
    el.setAttribute('role', 'status')
  }
  const d = $$('dialog[open]').pop()
  ;(d || document.body).append(el)
  el.textContent = s
  el.hidden = false
  clearTimeout(msg.timer)
  msg.timer = setTimeout(() => (el.hidden = true), 3600)
}
function modal(name, content, cls = '') {
  const d = document.createElement('dialog')
  d.className = cls
  d.setAttribute('aria-label', name)
  d.innerHTML =
    '<div class="row cap"><h2>' +
    esc(name) +
    '</h2><button class="circle quit" aria-label="Fechar">' +
    ico('close') +
    '</button></div>' +
    content
  document.body.append(d)
  d.querySelector('.quit').onclick = () => d.close()
  d.addEventListener('close', () => d.remove())
  d.showModal()
  return d
}
const read = (key, def) => {
    try {
      return JSON.parse(localStorage.getItem(localKey + key)) ?? def
    } catch {
      return def
    }
  },
  save = (key, v) => {
    try {
      localStorage.setItem(localKey + key, JSON.stringify(v))
      return true
    } catch {
      return false
    }
  }
function availableGroups() {
  return [...new Set([...groups, ...data.categories])]
}
const groups = ['Ofertas do dia', 'Frutas', 'Verduras', 'Legumes', 'Novidades', 'Combos', 'Especiais']
const defaults = {
  address: 'Rua Lins do Rego, 190 • Harmonia, Canoas – RS',
  instagram: 'casa.dasfruttas',
  about:
    'Somos a Casa das Frutas, a fruteira do bairro Harmonia, em Canoas. É aqui na Rua Lins do Rego que a gente recebe os vizinhos para escolher as frutas, verduras e legumes da semana.',
  hours: ['09:00-12:00,16:00-19:00', ...Array(5).fill('08:30-12:00,14:00-20:00'), '08:30-19:30'],
  photos: [],
}
function setup(o) {
  const d = o || sample()
  if (!o && !demo)
    d.products.forEach((p) => {
      p.offer = p.visible = false
      p.price = 0
    })
  if (!o && demo) {
    d.products.slice(0, 6).forEach((p, i) => {
      p.old = [599, 1099, 699, 499, 349, 499][i]
      p.special = i === 0
      p.fresh = i === 2
    })
    d.products.push({
      id: 'combo1',
      img: 'feira',
      name: 'Cesta da semana',
      price: 2990,
      old: 3690,
      cat: 'Combos',
      unit: 'cesta',
      combo: true,
      details: 'Banana, laranja, maçã e uva',
      offer: true,
      visible: true,
    })
  }
  d.store = { ...structuredClone(defaults), ...d.store }
  d.categories = [...new Set([...(d.categories || cats), ...d.products.map((p) => p.cat)])]
  d.stories ??= groups.slice()
  return d
}
function live() {
  return data && data.start <= today() && data.end >= today()
}
const visible = () => data.products.filter((p) => p.visible),
  active = (p) => live() && p.price > 0,
  discount = (p) => (p.offer && p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0)
const pic = (p) =>
  /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(p.img)
    ? p.img
    : /^\d+$/.test(p.img) && +p.img < 16
      ? 'img/' + p.img + '.webp'
      : 'img/feira.webp'
const link = () => (data?.clubOn !== false ? invite(data?.community) : ''),
  phone = () => (/^\d{10,11}$/.test(data?.phone) ? data.phone : '')
const wa = (txt, to = '') => 'https://wa.me/' + (to ? '55' + to : '') + '?text=' + encodeURIComponent(txt)
const stamp = (v) => (v ? new Date(v).toLocaleString('pt-BR', { timeZone: zone }) : 'Ainda sem registro')
let lastSync = read('synced', null),
  syncing = false,
  offline = false
const statusBtn = document.createElement('button')
statusBtn.type = 'button'
statusBtn.id = 'signal'
statusBtn.innerHTML = '<img src="marca.svg" alt="">'
document
  .querySelector('header .wrap')
  .insertBefore(statusBtn, document.querySelector('header .wrap').lastElementChild)
function state(k) {
  let label = {
    ok: 'Conectado ao Supabase',
    wait: 'Sincronizando',
    fail: 'Conexão indisponível',
    cache: 'Offline • dados em cache',
    local: 'Demonstração local',
    off: 'Sem internet',
  }[k]
  statusBtn.dataset.state = k
  statusBtn.title = label
  statusBtn.setAttribute('aria-label', label)
  if ($('#syncText')) $('#syncText').textContent = label
  if ($('#lastSync')) $('#lastSync').textContent = stamp(lastSync)
}
statusBtn.onclick = () => {
  modal(
    'Conexão',
    '<h3 id="syncText"></h3><p>' +
      (demo ? 'Os dados de teste ficam neste aparelho.' : 'Última sincronização<br><b id="lastSync"></b>') +
      '</p><button id="syncNow">Verificar agora</button>',
  )
  state(statusBtn.dataset.state)
  $('#syncNow').onclick = () => sync(true)
}
async function sync(force = false) {
  if (syncing) return false
  syncing = true
  const shop = typeof renderStore === 'function'
  try {
    if (demo) {
      if (shop) {
        data = setup(read('demo3', null))
        renderStore()
      }
      state('local')
      return true
    }
    if (!navigator.onLine) throw Error()
    if (force || offline || (!data && shop)) state('wait')
    let [r] = await api('/rest/v1/vitrine?select=' + (shop && (force || !data) ? 'versao,dados' : 'versao'))
    if (!Number.isInteger(r?.versao)) throw Error()
    if (shop && (force || !data || rev !== r.versao || offline)) {
      if (!('dados' in r)) [r] = await api('/rest/v1/vitrine?select=versao,dados')
      if (data && rev !== r.versao) {
        $('#story')?.close()
        $('#flyDialog')?.close()
      }
      data = setup(r.dados)
      rev = r.versao
      save('catalog3', r)
      offline = false
      renderStore()
    }
    offline = false
    lastSync = Date.now()
    save('synced', lastSync)
    state('ok')
    return true
  } catch (e) {
    offline = true
    if (shop) {
      const r = read('catalog3', null)
      if (!data && r) data = setup(r.dados)
      renderStore()
    }
    state(shop && data ? 'cache' : navigator.onLine ? 'fail' : 'off')
    return false
  } finally {
    syncing = false
  }
}
state(demo ? 'local' : 'wait')
function connect() {
  sync(true)
  setInterval(() => {
    if (!document.hidden) sync()
  }, 45000)
  window.addEventListener('online', () => sync(true))
  window.addEventListener('offline', () => sync())
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sync(true)
  })
  if (!demo && 'serviceWorker' in navigator && location.protocol !== 'file:')
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((r) => {
        r.update().catch(() => {})
        r.onupdatefound = () => {
          const w = r.installing
          w.onstatechange = () => {
            if (w.state === 'activated' && navigator.serviceWorker.controller)
              msg('Versão atualizada. Reabra para ver as novidades.')
          }
        }
      })
      .catch(() => msg('Modo offline indisponível neste navegador.'))
}
