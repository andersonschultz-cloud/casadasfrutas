const site = 'https://andersonschultz-cloud.github.io/casadasfrutas/',
  norm = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
let filter = 'Tudo',
  day = today()
function shareProduct(p) {
  return wa(
    'Casa das Frutas • ' +
      p.name +
      (active(p) ? ' — ' + money(p.price) + ' / ' + p.unit + ' em ' + date(today()) : ' — consulte a loja') +
      '\n' +
      site +
      '#ofertas',
  )
}
function renderStore() {
  if (!data) {
    data = setup(null)
    drawShop()
    data = null
    $('#dates').textContent = 'Não foi possível buscar os preços. Toque na fruta para tentar novamente.'
    $('#grid').innerHTML = ''
    $('.tools').hidden = true
    return
  }
  const offer = live() && visible().some((p) => p.offer)
  $('#fly').hidden = !offer || offline
  $('#ofertas h2').innerHTML =
    (offer ? 'Ofertas de hoje' : 'Na nossa banca') + '<span class="period">.</span>'
  $('#dates').textContent =
    (demo
      ? 'Demonstração com valores fictícios • '
      : offline
        ? 'Última consulta em ' + stamp(lastSync) + ' • Confirme os preços na loja. '
        : '') +
    (visible().length
      ? live()
        ? 'Preços de ' + date(data.start) + ' a ' + date(data.end) + ' ou enquanto durarem os estoques.'
        : 'Consulte os valores na loja.'
      : '')
  $('.tools').hidden = !visible().length
  const url = link()
  $('#club').hidden = !url
  $$('.join').forEach((a) => {
    a.hidden = !url
    if (url) a.href = url
    else a.href = '#club'
  })
  drawGrid()
  renderStories()
  drawShop()
  countCart()
  if ($('#bagBody')) drawBag()
}
function drawGrid() {
  const opts = [
    'Tudo',
    ...(live() && visible().some((p) => p.offer) ? ['Ofertas'] : []),
    ...data.categories.filter((c) => visible().some((p) => p.cat === c)),
  ]
  if (!opts.includes(filter)) filter = 'Tudo'
  const filters = $('#filters')
  const prev = filters.scrollLeft,
    had = filters.contains(document.activeElement)
  filters.innerHTML = opts
    .map((c) => '<button aria-pressed="' + (filter === c) + '">' + esc(c) + '</button>')
    .join('')
  filters.scrollLeft = prev
  if (had) filters.querySelector('[aria-pressed=true]').focus({ preventScroll: true })
  const q = norm($('#search').value.trim()),
    list = visible()
      .filter(
        (p) =>
          (filter === 'Tudo' || (filter === 'Ofertas' ? p.offer : p.cat === filter)) &&
          norm(p.name + ' ' + (p.details || '')).includes(q),
      )
      .sort((a, b) => Number(b.offer) - Number(a.offer))
  $('#grid').innerHTML =
    list
      .map(
        (p, i) => `<article>
 <img decoding="async" loading="${i < 4 ? 'eager' : 'lazy'}" class="media" alt="" src="${pic(p)}">
 ${active(p) && p.offer ? '<span class="badge ' + (discount(p) ? 'sale' : '') + '">' + (discount(p) ? '−' + discount(p) + '%' : 'Oferta') + '</span>' : ''}
 <a class="circle share" href="${esc(shareProduct(p))}" aria-label="Compartilhar ${esc(p.name)} pelo WhatsApp">${ico('wa')}</a>
 <h3 class="name">${esc(p.name)}</h3>${p.details ? '<p>' + esc(p.details) + '</p>' : ''}
 <div class="money">${active(p) && discount(p) ? '<del>' + money(p.old) + '</del>' : ''}
 <div class="row"><div><strong>${active(p) ? money(p.price) : 'Consulte'}</strong> <small>/ ${esc(p.unit)}</small></div><button class="add circle" aria-label="Adicionar ${esc(p.name)} à cesta" data-add="${esc(p.id)}">${ico('plus')}</button></div></div></article>`,
      )
      .join('') ||
    (visible().length
      ? '<div class="empty">Nenhum produto encontrado. <button id="resetFilter">Limpar filtros</button></div>'
      : '<div class="empty"><img src="img/feira.webp" alt=""><div><h3>As ofertas estão sendo preparadas.</h3><p>Enquanto isso, confira os horários e venha escolher seus produtos na loja.</p><a href="#loja" class="btn">Conhecer a loja</a></div></div>')
  if ($('#resetFilter'))
    $('#resetFilter').onclick = () => {
      filter = 'Tudo'
      $('#search').value = ''
      drawGrid()
    }
}
$('#search').oninput = () => data && drawGrid()
$('#filters').onclick = (e) => {
  if (e.target.matches('button')) {
    filter = e.target.textContent
    drawGrid()
  }
}
$('#grid').onclick = (e) => {
  const b = e.target.closest('[data-add]')
  if (b) addCart(b.dataset.add, b, b.closest('article').querySelector('img'))
}
$('#fly').onclick = async () => {
  if (await sync(true)) openFlyer(false)
  else msg('Aguarde a conexão para gerar o encarte.')
}
const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
function clock() {
  if (!data) return
  if (today() !== day) {
    day = today()
    $('#story')?.close()
    $('#flyDialog')?.close()
    renderStore()
    return
  }
  const h = new Date().toLocaleTimeString('pt-BR', {
      timeZone: zone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }),
    n = new Date(today() + 'T12:00Z').getUTCDay()
  const open = data.store.hours[n].split(',').some((s) => {
    let [a, b] = s.split('-')
    return a <= h && h < b
  })
  $('#open').textContent = open ? 'Aberto agora' : 'Fechado agora'
}
function drawShop() {
  const s = data.store,
    q = encodeURIComponent(s.address)
  $('#address').textContent = s.address
  $('#about').textContent = s.about
  $('#photos').innerHTML = s.photos
    .filter((img) => pic({ img }) === img)
    .map(
      (img, i) =>
        '<img loading="lazy" src="' + img + '" alt="Casa das Frutas • vista da loja ' + (i + 1) + '">',
    )
    .join('')
  $('#directions').innerHTML =
    '<a class="btn" href="https://www.google.com/maps/search/?api=1&query=' +
    q +
    '">' +
    ico('pin') +
    'Google Maps</a><a class="btn ghost" href="https://waze.com/ul?q=' +
    q +
    '&navigate=yes">Waze</a>'
  $('#schedule').innerHTML = [1, 2, 3, 4, 5, 6, 0]
    .map(
      (n) =>
        '<div class="row"><strong>' +
        days[n] +
        '</strong><span>' +
        esc(s.hours[n].replaceAll('-', ' – ').replaceAll(',', ' e ') || 'Fechado') +
        '</span></div>',
    )
    .join('')
  $('#contact').innerHTML =
    (phone()
      ? '<a class="btn" href="' +
        wa('Olá! Gostaria de consultar a disponibilidade dos produtos.', phone()) +
        '">' +
        ico('wa') +
        'WhatsApp</a>'
      : '') +
    (/^[\w.]{1,30}$/.test(s.instagram)
      ? '<a class="btn ghost" href="https://www.instagram.com/' +
        s.instagram +
        '/">' +
        ico('ig') +
        'Instagram</a>'
      : '')
  const meta = JSON.parse($('#seo').textContent)
  meta.address = s.address
  if (phone()) meta.telephone = '+55' + phone()
  else delete meta.telephone
  $('#seo').textContent = JSON.stringify(meta)
  clock()
}
setInterval(clock, 15000)
