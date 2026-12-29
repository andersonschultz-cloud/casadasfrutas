let token,
  dirty = false,
  busy = 0,
  expiry = 0
const statusText = (s) => ($('#status').textContent = s)
const post = (path, body) => api('/auth/v1/' + path, { method: 'POST', body: JSON.stringify(body) })
$('#login').onsubmit = async (e) => {
  e.preventDefault()
  const email = $('#email').value.trim(),
    btn = $('#login button')
  btn.disabled = true
  try {
    const r = await post('token?grant_type=password', { email, password: $('#password').value })
    setSession(r)
    await openEditor()
    $('#password').value = ''
  } catch (err) {
    $('#info').textContent = 'Confira as credenciais, a permissão da conta e a conexão.'
  } finally {
    btn.disabled = false
  }
}
let refreshToken
function setSession(r) {
  token = r.access_token
  refreshToken = r.refresh_token
  expiry = Date.now() + r.expires_in * 1000
}
$('#out').onclick = async () => {
  if (dirty && !confirm('Sair sem publicar as alterações?')) return
  dirty = false
  try {
    await api('/auth/v1/logout', { method: 'POST' }, token)
  } catch {}
  location.reload()
}
const week = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
let originalPrices = '',
  saving = false
const priceList = () =>
  JSON.stringify([data.start, data.end, data.products.map((p) => [p.id, p.price, p.old, p.offer, p.visible])])
function change() {
  dirty = true
  statusText('Alterações pendentes • ' + visible().length + ' produtos visíveis')
}
window.onbeforeunload = (e) => {
  if (dirty) {
    e.preventDefault()
    e.returnValue = true
  }
}
function tab(id) {
  $$('#tabs button').forEach((b) => {
    b.setAttribute('aria-pressed', b.dataset.tab === id)
    $('#' + b.dataset.tab).hidden = b.dataset.tab !== id
  })
}
$('#tabs').onclick = (e) => {
  if (e.target.dataset.tab) tab(e.target.dataset.tab)
}
const num = (s) =>
  /^\d{1,4}([,.]\d{1,2})?$/.test(s.trim()) ? Math.round(Number(s.replace(',', '.')) * 100) : NaN
const value = (n) => (n > 0 ? (n / 100).toFixed(2).replace('.', ',') : '')
async function resize(f, wide = false) {
  busy++
  try {
    const img = new Image(),
      url = URL.createObjectURL(f)
    img.src = url
    try {
      await img.decode()
    } finally {
      URL.revokeObjectURL(url)
    }
    const c = document.createElement('canvas'),
      w = wide ? 880 : 416,
      h = wide ? 550 : 416,
      r = Math.max(w / img.width, h / img.height)
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(img, (w - img.width * r) / 2, (h - img.height * r) / 2, img.width * r, img.height * r)
    return c.toDataURL('image/jpeg', 0.81)
  } catch {
    msg('Não consegui abrir a foto. Tente JPEG ou PNG.')
    return null
  } finally {
    busy--
  }
}
function rows() {
  $('#rows').innerHTML = data.products
    .map(
      (p, i) =>
        `<div class="record" data-i="${i}"><button class="flat"><img loading="lazy" src="${pic(p)}" alt="">${esc(p.name)}</button>${['price', 'old', 'offer', 'visible'].map((k, n) => '<input aria-label="' + ['Preço atual', 'Preço anterior', 'Oferta', 'Exibir'][n] + ' de ' + esc(p.name) + '" data-k="' + k + '" ' + (n > 1 ? 'type="checkbox" ' + (p[k] ? 'checked' : '') : 'inputmode="decimal" maxlength="7" value="' + value(p[k]) + '"') + '>').join('')}</div>`,
    )
    .join('')
  searchRows()
}
function searchRows() {
  $$('#rows .record').forEach(
    (r, i) =>
      (r.hidden = !data.products[i].name.toLowerCase().includes($('#query').value.trim().toLowerCase())),
  )
}
$('#query').oninput = searchRows
$('#rows').oninput = (e) => {
  const r = e.target.closest('.record'),
    p = data.products[+r.dataset.i],
    k = e.target.dataset.k,
    t = e.target
  p[k] = t.type === 'checkbox' ? t.checked : t.value.trim() ? num(t.value) : 0
  r.classList.remove('invalid')
  r.classList.add('edited')
  change()
}
$('#rows').onclick = (e) => {
  const b = e.target.closest('button')
  if (b) edit(+b.parentElement.dataset.i)
}
const options = (a, x) =>
  [...new Set([...a, x])]
    .map((v) => '<option ' + (x === v ? 'selected' : '') + '>' + esc(v) + '</option>')
    .join('')
function edit(i, isCombo = false) {
  let p = {
    ...(data.products[i] || {
      id: crypto.randomUUID(),
      img: 'feira',
      name: '',
      price: 0,
      visible: true,
      offer: true,
      cat: isCombo ? 'Combos' : data.categories[0],
      unit: isCombo ? 'cesta' : 'kg',
      combo: isCombo,
    }),
  }
  const d = modal(
    i < 0 ? (isCombo ? 'Novo combo' : 'Novo produto') : 'Editar produto',
    `<form id="editForm"><div class="flex"><img class="thumb" src="${pic(p)}" alt=""><label>Foto<input id="file" type="file" accept="image/*"></label></div>
 <label>Nome<input required id="pname" value="${esc(p.name)}" maxlength="42"></label><label>Descrição ou itens do combo<textarea maxlength="150" id="details">${esc(p.details || '')}</textarea></label>
 <div class="pair"><label>Preço em R$<input inputmode="decimal" id="price" value="${value(p.price)}"></label><label>Antes (opcional)<input inputmode="decimal" id="old" value="${value(p.old)}"></label><label>Categoria<select id="cat">${options(data.categories, p.cat)}</select></label><label>Unidade<select id="unit">${options([...units, 'cesta', 'combo'], p.unit)}</select></label></div>
 <div class="options">${['visible', 'offer', 'story', 'special', 'fresh', 'combo'].map((k, j) => '<label><input type="checkbox" id="' + k + 'Flag" ' + ((k === 'story' ? p[k] !== false : p[k]) ? 'checked' : '') + '> ' + ['Exibir', 'Oferta', 'Nos Stories', 'Especial', 'Novidade', 'Combo'][j] + '</label>').join('')}</div>
 <label>Ordem nos Stories (menor primeiro)<input type="number" min="0" max="9999" id="order" value="${Number(p.order) || 0}"></label>
 <button class="wide">Aplicar alterações</button>${i >= 0 ? '<button type="button" class="flat red" id="remove">Excluir produto</button>' : ''}</form>`,
  )
  $('#file').onchange = async (e) => {
    let f = e.target.files[0]
    if (f) {
      const img = await resize(f)
      if (img && d.open) {
        p.img = img
        $('.thumb').src = img
      }
    }
  }
  if (i >= 0)
    $('#remove').onclick = () => {
      if (confirm('Excluir ' + p.name + ' na próxima publicação?')) {
        data.products.splice(i, 1)
        d.close()
        rows()
        change()
        msg('Produto removido do rascunho.')
      }
    }
  $('#editForm').onsubmit = (e) => {
    e.preventDefault()
    if (busy) return msg('Aguarde a foto.')
    for (const k of ['visible', 'offer', 'story', 'special', 'fresh', 'combo'])
      p[k] = $('#' + k + 'Flag').checked
    p.name = $('#pname').value.trim()
    p.details = $('#details').value.trim()
    p.price = $('#price').value ? num($('#price').value) : 0
    p.old = $('#old').value ? num($('#old').value) : 0
    p.cat = $('#cat').value
    p.unit = $('#unit').value
    p.order = Number($('#order').value)
    if (!p.name || invalid(p))
      return msg('Confira nome e preço. O valor anterior deve ser maior ou ficar vazio.')
    if (!data.categories.includes(p.cat)) data.categories.push(p.cat)
    if (i < 0) data.products.unshift(p)
    else data.products[i] = p
    $('#query').value = ''
    d.close()
    rows()
    channels()
    change()
    msg('Produto atualizado no rascunho.')
  }
}
$('#new').onclick = () => edit(-1)
$('#combo').onclick = () => edit(-1, true)
function channels() {
  $('#channels').innerHTML = availableGroups()
    .map(
      (g, i) =>
        '<label><input type="checkbox" data-index="' +
        i +
        '" ' +
        (data.stories.includes(g) ? 'checked' : '') +
        '> ' +
        g +
        '</label>',
    )
    .join('')
  $('#channels').onchange = () => {
    data.stories = $$('#channels input:checked').map((el) => availableGroups()[el.dataset.index])
    change()
  }
  $('#categoryRows').innerHTML = data.categories
    .map(
      (c, i) =>
        '<div class="row"><b>' +
        esc(c) +
        '</b><div><button class="flat" data-rename="' +
        i +
        '">Renomear</button><button class="flat red" data-remove="' +
        i +
        '">Excluir</button></div></div>',
    )
    .join('')
}
function categoryName(value) {
  const s = value?.trim()
  return s &&
    s.length <= 25 &&
    !['tudo', 'ofertas', ...data.categories.map((c) => c.toLowerCase())].includes(s.toLowerCase())
    ? s
    : ''
}
$('#categoryRows').onclick = (e) => {
  const { rename, remove } = e.target.dataset
  if (rename != null) {
    const old = data.categories[rename],
      name = categoryName(prompt('Novo nome da categoria', old))
    if (!name) return msg('Nome vazio, reservado ou já cadastrado.')
    data.stories = data.stories.map((g) => (g === old ? name : g))
    data.categories[rename] = name
    data.products.forEach((p) => {
      if (p.cat === old) p.cat = name
    })
  } else if (remove != null) {
    if (data.categories.length <= 1 || data.products.some((p) => p.cat === data.categories[remove]))
      return msg('Mantenha uma categoria e mova os produtos antes de excluir.')
    data.stories = data.stories.filter((g) => g !== data.categories[remove])
    data.categories.splice(+remove, 1)
  } else return
  channels()
  change()
}
$('#addCategory').onclick = () => {
  const s = categoryName($('#category').value)
  if (!s) return msg('Use um nome novo e válido.')
  data.categories.push(s)
  $('#category').value = ''
  channels()
  change()
}
function pictures() {
  $('#pictures').innerHTML = data.store.photos
    .map(
      (s, i) =>
        '<button class="ghost" data-photo="' +
        i +
        '"><img src="' +
        pic({ img: s }) +
        '" alt="Foto ' +
        (i + 1) +
        '">Remover</button>',
    )
    .join('')
  $('#upload').disabled = data.store.photos.length >= 3
}
$('#pictures').onclick = (e) => {
  const b = e.target.closest('button')
  if (b) {
    data.store.photos.splice(+b.dataset.photo, 1)
    pictures()
    change()
  }
}
$('#upload').onchange = async (e) => {
  const f = e.target.files[0]
  if (!f) return
  const img = await resize(f, true)
  if (img) {
    data.store.photos.push(img)
    pictures()
    change()
  }
  e.target.value = ''
}
$('#justToday').onclick = () => {
  for (const k of ['start', 'end']) data[k] = $('#' + k).value = today()
  change()
}
async function openEditor() {
  let d = demo ? read('demo3', null) : null
  if (!demo) {
    const [row] = await api('/rest/v1/feira?id=eq.1&select=dados,versao', {}, token)
    if (!row) throw Error('Sem permissão')
    rev = row.versao
    d = row.dados
  }
  data = setup(d)
  originalPrices = priceList()
  $('#login').hidden = true
  $('#editor').hidden = false
  $('#out').hidden = demo
  $('#demo').hidden = !demo
  $('#updated').textContent = 'Última atualização dos preços • ' + stamp(data.priceTime || data.updated)
  for (const k of ['start', 'end', 'phone', 'community', 'clubOn', 'address', 'about', 'instagram']) {
    const obj = ['address', 'about', 'instagram'].includes(k) ? data.store : data,
      t = $('#' + k)
    if (k === 'clubOn') t.checked = obj[k] !== false
    else t.value = obj[k] || ''
    t.oninput = () => {
      obj[k] = t.type === 'checkbox' ? t.checked : t.value.trim()
      change()
    }
  }
  $('#opening').innerHTML = week
    .map((s, n) => {
      const times = data.store.hours[n].split(/[-,]/)
      return (
        '<strong>' +
        s +
        '</strong><div class="times">' +
        [0, 1, 2, 3]
          .map(
            (i) =>
              '<label>' +
              ['Abre', 'Fecha', 'Reabre', 'Fecha'][i] +
              '<input type="time" value="' +
              esc(times[i] || '') +
              '"></label>',
          )
          .join('') +
        '</div>'
      )
    })
    .join('')
  $('#opening').oninput = change
  rows()
  pictures()
  channels()
  tab('goods')
  statusText(demo ? 'Modo de teste' : !d ? 'Marque Exibir nos produtos com preço.' : 'Dados carregados.')
}
function invalid(p) {
  return (
    !Number.isFinite(p.price) ||
    p.price < 0 ||
    (p.visible && !p.price) ||
    Number.isNaN(p.old) ||
    (p.old && p.old <= p.price)
  )
}
function validate() {
  if (busy) return msg('Aguarde as fotos.')
  if (!data.start || !data.end || data.start > data.end) {
    tab('goods')
    $('#start').focus()
    return msg('Revise a validade dos preços.')
  }
  const i = data.products.findIndex(invalid)
  if (i >= 0) {
    tab('goods')
    $('#query').value = ''
    searchRows()
    const r = $$('#rows .record')[i]
    r.classList.add('invalid')
    r.querySelector('input').focus()
    return msg(data.products[i].name + ': confira o preço. O anterior deve ser maior ou ficar vazio.')
  }
  if (
    (data.phone && !phone()) ||
    (data.community && !invite(data.community)) ||
    !data.store.address ||
    (data.store.instagram && !/^[\w.]{1,30}$/.test(data.store.instagram))
  ) {
    tab('shop')
    return msg('Confira WhatsApp com DDD, convite, endereço e Instagram.')
  }
  for (const [n, r] of $$('.times').entries()) {
    let [a, b, c, d] = [...r.querySelectorAll('input')].map((t) => t.value)
    if (((a || b) && !(a && a < b)) || ((c || d) && !(c && c < d && b && c >= b))) {
      tab('shop')
      r.scrollIntoView({ block: 'center' })
      return msg('Revise os horários de ' + week[n])
    }
    data.store.hours[n] = (a ? a + '-' + b : '') + (c ? ',' + c + '-' + d : '')
  }
  if (JSON.stringify(data).length > 1800000)
    return msg('Catálogo acima do limite. Reduza o número de fotos próprias.')
  return true
}
$('#preview').onclick = async () => {
  if (!validate()) return
  if (!live()) return msg('Ajuste a validade para incluir hoje.')
  if (!demo) {
    try {
      const [r] = await api('/rest/v1/vitrine?select=versao')
      if (r.versao !== rev) return msg('Catálogo atualizado em outro aparelho. Reabra o painel.')
    } catch {
      return msg('Não foi possível conferir a versão da loja.')
    }
  }
  openFlyer(true, dirty)
}
$('#save').onclick = async () => {
  if (saving || !validate()) return
  if (
    !demo &&
    !confirm(
      'Publicar ' + visible().length + ' produtos de ' + date(data.start) + ' a ' + date(data.end) + '?',
    )
  )
    return
  saving = true
  $('#editor').inert = true
  statusText('Salvando…')
  try {
    const next = { ...data, updated: new Date().toISOString() }
    if (!data.priceTime || priceList() !== originalPrices) next.priceTime = next.updated
    if (demo) {
      if (!save('demo3', next)) throw Error('Sem espaço neste navegador.')
    } else {
      if (Date.now() > expiry - 60000)
        setSession(await post('token?grant_type=refresh_token', { refresh_token: refreshToken }))
      const result = await api(
        '/rest/v1/feira?id=eq.1&versao=eq.' + rev,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ dados: next, versao: rev + 1 }),
        },
        token,
      )
      if (!result?.length) throw Error('Catálogo alterado ou sem permissão. Confira antes de recarregar.')
      rev++
    }
    data.updated = next.updated
    data.priceTime = next.priceTime
    originalPrices = priceList()
    dirty = false
    rows()
    $('#updated').textContent = 'Última atualização dos preços • ' + stamp(data.priceTime)
    statusText(demo ? 'Teste salvo neste navegador.' : 'Publicado com sucesso!')
    msg(demo ? 'Demonstração salva.' : 'Alterações publicadas.')
    if (!demo) {
      try {
        const [r] = await api('/rest/v1/vitrine?select=dados')
        if (!r.dados?.store) statusText('Salvo. Execute o SQL da versão 3 para exibir os dados da loja.')
      } catch {
        statusText('Salvo. Confira a vitrine quando a conexão voltar.')
      }
    }
  } catch (e) {
    statusText(e.message)
  } finally {
    saving = false
    $('#editor').inert = false
  }
}
connect()
if (demo) openEditor()
