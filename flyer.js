const dependency = (src, key) =>
  window[key]
    ? Promise.resolve()
    : new Promise((resolve, reject) => {
        const s = document.createElement('script')
        s.src = 'lib/' + src + '.js'
        s.onload = resolve
        s.onerror = reject
        document.head.append(s)
      })
const formats = { story: [1080, 1920], feed: [1080, 1350], square: [1080, 1080], paper: [2480, 3508] }
function getImage(src) {
  const im = new Image()
  im.src = src
  return im.decode().then(() => im)
}
async function artwork(part, format, theme, num, pages, draft) {
  const [w, h] = formats[format],
    c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d'),
    H = (h * 1080) / w,
    short = H < 1200,
    long = H > 1700
  x.scale(w / 1080, w / 1080)
  const [bg, ink, accent, price] = [
    ['#10472f', '#fffaf0', '#ffcf46', '#10472f'],
    ['#ffcf46', '#0b4029', '#fff5d9', '#b32e1d'],
    ['#991e24', '#fff8e4', '#ffce4a', '#a02224'],
  ][theme]
  function box(l, t, b, a, r, color) {
    x.fillStyle = color
    x.beginPath()
    x.roundRect(l, t, b, a, r)
    x.fill()
  }
  function txt(s, l, y, size, color, max, font = 'M', align = 'center') {
    x.textAlign = align
    x.fillStyle = color
    x.font = '800 ' + size + 'px ' + font + ', Arial'
    while (x.measureText(s).width > max && size > 19) x.font = '800 ' + --size + 'px ' + font + ', Arial'
    x.fillText(s, l, y, max)
  }
  await document.fonts.ready
  const [logo, ...photos] = await Promise.all([
    getImage(document.querySelector('.brand img').src),
    ...part.map((p) => getImage(pic(p))),
  ])
  box(0, 0, 1080, H, 0, bg)
  const top = long ? 120 : short ? 28 : 48
  x.fillStyle = accent
  for (let j = 0; j <= 26; j++) {
    x.beginPath()
    x.arc(j * 42, 0, 17, 0, Math.PI * 2)
    x.fill()
  }
  box(310, top, 460, 68, 34, '#fff9eb')
  x.drawImage(logo, 345, top + 6, 50, 55)
  txt('Casa das Frutas', 578, top + 47, 39, '#103e2e', 340, 'F')
  txt(
    theme === 1 ? 'Feira do dia' : theme === 2 ? 'Preço especial' : 'Ofertas de hoje',
    540,
    top + (short ? 148 : 175),
    short ? 84 : 104,
    ink,
    990,
    'F',
  )
  const dateLine = date(today())
  txt(
    (demo ? 'DEMONSTRAÇÃO  •  ' : draft ? 'RASCUNHO  •  ' : '') +
      'Gerado em ' +
      dateLine +
      '    •    ' +
      num +
      ' / ' +
      pages,
    540,
    top + (short ? 188 : 223),
    29,
    ink,
    980,
  )
  const y0 = top + (short ? 206 : 251),
    end = H - (long ? 345 : short ? 203 : 236),
    cols = part.length === 1 ? 1 : 2,
    rows = Math.ceil(part.length / cols),
    cw = 1000 / cols,
    ch = (end - y0) / rows
  for (let i = 0; i < part.length; i++) {
    const p = part[i],
      mid = part.length % 2 && i === part.length - 1 ? 540 : 40 + cw * ((i % cols) + 0.5),
      y = y0 + ch * Math.floor(i / cols)
    box(mid - cw / 2 + 9, y + 6, cw - 18, ch - 16, 30, '#fff')
    const sz = Math.min(cw - 46, ch - (short ? 126 : 154), 635)
    const photo = photos[i],
      ratio = Math.min(sz / photo.height, (cw - 56) / photo.width)
    x.drawImage(
      photo,
      mid - (photo.width * ratio) / 2,
      y + 9 + (ch - (short ? 120 : 150) - photo.height * ratio) / 2,
      photo.width * ratio,
      photo.height * ratio,
    )
    if (discount(p)) {
      box(mid - cw / 2 + 24, y + 21, 112, 48, 24, '#b92421')
      txt('−' + discount(p) + '%', mid - cw / 2 + 80, y + 55, 28, 'white', 97)
    }
    txt(p.name, mid, y + ch - (short ? 82 : 100), short ? 33 : 39, '#1a3627', cw - 50)
    txt(money(p.price) + ' / ' + p.unit, mid, y + ch - 33, short ? 50 : 60, price, cw - 44, 'F')
  }
  const qr = link(),
    left = 49,
    right = qr ? 820 : 980,
    yy = end + (short ? 29 : 37)
  txt(data.store.address, left, yy, 31, ink, right, 'M', 'left')
  txt(
    [phone() ? 'WhatsApp  ' + phone() : '', data.store.instagram ? '@' + data.store.instagram : '']
      .filter(Boolean)
      .join('   •   '),
    left,
    yy + 41,
    29,
    ink,
    right,
    'M',
    'left',
  )
  if (qr) {
    await dependency('qr', 'qrcode')
    const code = qrcode(0, 'M')
    code.addData(qr)
    code.make()
    const n = code.getModuleCount(),
      unit = 142 / (n + 8)
    box(890, end, 142, 142, 4, 'white')
    x.fillStyle = '#111'
    for (let r = 0; r < n; r++)
      for (let col = 0; col < n; col++)
        if (code.isDark(r, col))
          x.fillRect(890 + (col + 4) * unit, end + (r + 4) * unit, unit + 0.16, unit + 0.16)
    txt('Entre na comunidade pelo QR Code →', left, yy + 82, 28, accent, 792, 'M', 'left')
  }
  txt(
    'Ofertas válidas para o dia ' + dateLine + ' ou enquanto durarem os estoques.',
    540,
    end + (short ? 177 : 191),
    28,
    ink,
    1000,
  )
  return c
}
function openFlyer(admin, draft = false) {
  let all = visible().filter((p) => active(p) && (admin || p.offer)),
    ids = all.filter((p) => p.offer).map((p) => p.id)
  if (!all.length) return msg('Selecione produtos visíveis com preços válidos para hoje.')
  if (!ids.length) ids = all.map((p) => p.id)
  let page = 0,
    seq = 0,
    url,
    file
  const d = modal(
    'Encarte do dia',
    `<p class="hint">${draft ? 'Prévia com alterações pendentes. Publique para retirar a marca de rascunho.' : 'Valores de ' + date(today()) + ' • horário de Brasília'}</p>
 <div class="flyControls"><label>Formato<select id="format"><option value="story">Stories • 9:16</option><option value="feed">Feed • 4:5</option><option value="square">WhatsApp • 1:1</option><option value="paper">Impressão • A4</option></select></label>
 <label>Modelo<select id="theme"><option>Verde-folha</option><option>Manga</option><option>Morango</option></select></label></div>
 ${admin ? '<details><summary>Escolher e ordenar produtos</summary><div id="pick"></div></details>' : ''}
 <div id="art"></div><div class="row"><button id="back" aria-label="Página anterior" class="circle">←</button><b id="pages"></b><button class="circle" aria-label="Próxima página" id="forward">→</button></div>
 <div class="flex" id="flyActions"><a class="btn" id="png">Baixar PNG</a><button id="pdf" class="ghost">PDF completo</button><button id="share" hidden>Compartilhar</button></div>`,
    'flyer',
  )
  d.id = 'flyDialog'
  const size = () => ($('#format').value === 'square' ? 4 : 6)
  function items() {
    return ids.map((id) => all.find((p) => p.id === id))
  }
  function controls() {
    if (!admin) return
    const list = [...items(), ...all.filter((p) => !ids.includes(p.id))]
    $('#pick').innerHTML = list
      .map(
        (p, i) =>
          '<div class="row"><label><input data-i="' +
          i +
          '" type="checkbox" ' +
          (i < ids.length ? 'checked' : '') +
          '> ' +
          esc(p.name) +
          '</label>' +
          (i < ids.length
            ? '<div><button data-up="' +
              i +
              '" aria-label="Subir ' +
              esc(p.name) +
              '" class="flat" ' +
              (!i ? 'disabled' : '') +
              '>↑</button><button data-down="' +
              i +
              '" aria-label="Descer ' +
              esc(p.name) +
              '" class="flat" ' +
              (i === ids.length - 1 ? 'disabled' : '') +
              '>↓</button></div>'
            : '') +
          '</div>',
      )
      .join('')
    $('#pick').onclick = (e) => {
      const t = e.target.dataset
      if (t.i != null) {
        let id = list[t.i].id
        ids = ids.includes(id) ? ids.filter((a) => a !== id) : [...ids, id]
      } else if (t.up != null || t.down != null) {
        let i = +(t.up ?? t.down),
          j = t.up != null ? i - 1 : i + 1
        ;[ids[i], ids[j]] = [ids[j], ids[i]]
      } else return
      page = 0
      controls()
      draw()
    }
  }
  async function draw() {
    const run = ++seq,
      n = size(),
      pages = Math.ceil(ids.length / n),
      fmt = $('#format').value
    $('#flyActions').hidden = true
    $('#pages').textContent = pages ? page + 1 + ' de ' + pages : 'Escolha os produtos'
    $('#back').disabled = !page
    $('#forward').disabled = page + 1 >= pages
    $('#art').textContent = pages ? 'Preparando…' : ''
    if (!pages) return
    try {
      const canvas = await artwork(
        items().slice(page * n, page * n + n),
        fmt,
        $('#theme').selectedIndex,
        page + 1,
        pages,
        draft,
      )
      const blob = await new Promise((r) => canvas.toBlob(r))
      if (run !== seq || !d.open) return
      if (!blob) throw Error()
      URL.revokeObjectURL(url)
      url = URL.createObjectURL(blob)
      $('#art').replaceChildren(canvas)
      $('#png').href = url
      $('#png').download = 'Casa-das-Frutas-' + today() + '-' + fmt + '-' + (page + 1) + '.png'
      file = new File([blob], $('#png').download, { type: 'image/png' })
      $('#share').hidden = !navigator.canShare?.({ files: [file] })
      $('#flyActions').hidden = false
    } catch {
      if (d.open) $('#art').textContent = 'Não foi possível gerar. Confira as imagens e a conexão.'
    }
  }
  $('#share').onclick = async () => {
    try {
      await navigator.share({ files: [file] })
    } catch (e) {
      if (e.name !== 'AbortError') msg('Baixe o PNG para compartilhar.')
    }
  }
  $('#pdf').onclick = async (e) => {
    const btn = e.currentTarget,
      run = seq
    btn.disabled = true
    btn.textContent = 'Gerando…'
    try {
      const n = size(),
        pages = Math.ceil(ids.length / n),
        list = items(),
        fmt = $('#format').value,
        theme = $('#theme').selectedIndex
      await dependency('pdf', 'jspdf')
      const [w, h] = formats[fmt],
        format = fmt === 'paper' ? 'a4' : [w / 4, h / 4],
        pdf = new jspdf.jsPDF({ unit: 'mm', format, orientation: 'portrait', compress: true })
      for (let i = 0; i < pages; i++) {
        if (!d.open || seq !== run) return
        const c = await artwork(list.slice(i * n, i * n + n), fmt, theme, i + 1, pages, draft)
        if (i) pdf.addPage(format, 'portrait')
        pdf.addImage(
          c.toDataURL('image/jpeg', 0.96),
          'JPEG',
          0,
          0,
          pdf.internal.pageSize.getWidth(),
          pdf.internal.pageSize.getHeight(),
        )
        c.width = 0
      }
      pdf.save('Casa-das-Frutas-' + today() + '.pdf')
    } catch {
      msg('Não foi possível gerar o PDF. Tente menos itens.')
    } finally {
      btn.disabled = false
      btn.textContent = 'PDF completo'
    }
  }
  $('#format').onchange = () => {
    page = 0
    draw()
  }
  $('#theme').onchange = draw
  $('#back').onclick = () => {
    page--
    draw()
  }
  $('#forward').onclick = () => {
    page++
    draw()
  }
  d.onclose = () => URL.revokeObjectURL(url)
  controls()
  draw()
}
