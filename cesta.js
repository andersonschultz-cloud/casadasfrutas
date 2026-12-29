const cart = new Map(
  read(
    'cart3',
    read('lista', []).map((id) => [id, 1]),
  ),
)
function countCart() {
  $$('.count').forEach((b) => {
    b.textContent = cart.size
    b.setAttribute('aria-label', cart.size + ' itens diferentes')
  })
  if (!save('cart3', [...cart])) msg('Não foi possível salvar a cesta neste aparelho.')
}
function addCart(id, b, img) {
  if (!data || !visible().some((p) => p.id === id)) return msg('Produto indisponível.')
  cart.set(id, Math.min(999, (cart.get(id) || 0) + 1))
  countCart()
  const orig = b.innerHTML
  if (!b.dataset.busy) {
    b.dataset.busy = '1'
    b.innerHTML = ico('check') + ' Adicionado'
    if (b.classList.contains('circle')) b.innerHTML = ico('check')
    b.classList.add('done')
    setTimeout(() => {
      b.innerHTML = orig
      b.classList.remove('done')
      delete b.dataset.busy
    }, 750)
  }
  if (quiet() || !img || b.closest('dialog')) return
  const target = matchMedia('(max-width:800px)').matches ? $('.dock .basket') : $('#cart'),
    a = img.getBoundingClientRect(),
    z = target.getBoundingClientRect(),
    f = img.cloneNode()
  f.className = 'flying'
  f.loading = 'eager'
  document.body.append(f)
  let x = a.left + a.width / 2 - 30,
    y = a.top + a.height / 2 - 30
  f.animate(
    [
      { transform: 'translate(' + x + 'px,' + y + 'px)' },
      { transform: 'translate(' + (x + z.x) / 2 + 'px,' + (y - 85) + 'px) rotate(22deg)', offset: 0.33 },
      {
        transform: 'translate(' + (z.x + z.width / 2 - 30) + 'px,' + (z.y - 8) + 'px) scale(.24)',
        opacity: 0.5,
      },
    ],
    { duration: 560, easing: 'ease-in-out' },
  ).onfinish = () => {
    f.remove()
    target.animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], { duration: 300 })
  }
}
const qtyText = (n) => String(n).replace('.', ',')
function summary() {
  const lines = [...cart].map(([id, n]) => {
    const p = data && visible().find((a) => a.id === id)
    return { id, n, p, cost: p && active(p) ? Math.round(p.price * n) : null }
  })
  const valid = lines.every((x) => x.cost !== null)
  const sum = lines.reduce((a, x) => a + x.cost, 0),
    saved = lines.reduce(
      (a, x) => a + (x.p && discount(x.p) && active(x.p) ? Math.round((x.p.old - x.p.price) * x.n) : 0),
      0,
    )
  const text =
    'Olá, Casa das Frutas! Podem confirmar minha lista?\n\n' +
    lines
      .map(({ p, n, cost }) =>
        p
          ? '• ' + qtyText(n) + ' × ' + p.unit + ' de ' + p.name + (cost != null ? ' — ' + money(cost) : '')
          : 'Indisponível',
      )
      .join('\n') +
    (valid ? '\n\nTotal estimado: ' + money(sum) : '') +
    '\nValores por peso podem variar na pesagem.'
  return { lines, sum, saved, valid, text }
}
function drawBag() {
  const area = $('#bagBody'),
    { lines, sum, saved, valid, text } = summary()
  if (!data) {
    area.innerHTML = '<p>Conecte-se para atualizar a cesta.</p>'
    return
  }
  if (!lines.length) {
    area.innerHTML =
      '<p>Sua cesta está vazia. Use o botão + para escolher seus produtos.</p><button id="browse">Ver produtos</button>'
    $('#browse').onclick = () => {
      area.closest('dialog').close()
      location.hash = 'ofertas'
    }
    return
  }
  area.innerHTML =
    lines
      .map(
        ({ p, n, id, cost }, i) =>
          `<div class="line" data-line="${i}"><div class="flex">${p ? '<img src="' + pic(p) + '" alt="">' : ''}<div class="desc"><b>${p ? esc(p.name) : 'Indisponível'}</b><small>${cost !== null ? money(p.price) + ' / ' + esc(p.unit) : 'Consulte a loja'}</small></div><b>${cost !== null ? money(cost) : ''}</b></div><div class="row"><button class="flat" data-step="0">Remover</button>${p ? '<div class="qty flex"><button class="circle" data-step="-1" aria-label="Diminuir ' + esc(p.name) + '">−</button><b>' + qtyText(n) + ' ' + esc(p.unit) + '</b><button class="circle" data-step="1" aria-label="Aumentar ' + esc(p.name) + '">+</button></div>' : ''}</div></div>`,
      )
      .join('') +
    (valid
      ? '<div class="row totals">Total estimado <b>' + money(sum) + '</b></div>'
      : '<p>Remova os itens indisponíveis ou consulte os preços na loja.</p>') +
    (saved ? '<b class="saving"></b>' : '') +
    '<p class="hint">O valor final dos produtos vendidos por peso pode variar conforme a pesagem.</p><button id="copy" class="ghost wide">Copiar lista</button><button id="review" class="wide" ' +
    (!valid || !phone() ? 'disabled' : '') +
    '>' +
    ico('wa') +
    'Conferir preços para enviar</button><p class="hint" id="reviewStatus">' +
    (!phone() ? 'WhatsApp da loja ainda não configurado.' : '') +
    '</p>'
  if (saved) {
    const el = $('.saving'),
      start = performance.now()
    requestAnimationFrame(function step(t) {
      const k = quiet() ? 1 : Math.min(1, (t - start) / 360)
      el.textContent = 'Você economiza ' + money(Math.round(saved * k))
      if (k < 1) requestAnimationFrame(step)
    })
  }
  area.onclick = (e) => {
    const b = e.target.closest('[data-step]')
    if (!b) return
    const { id, n, p } = lines[+b.closest('[data-line]').dataset.line],
      k = +b.dataset.step,
      inc = p?.unit === 'kg' ? 0.25 : 1,
      next = n + k * inc
    if (!k || next <= 0) cart.delete(id)
    else cart.set(id, Math.min(999, next))
    countCart()
    drawBag()
    area
      .querySelector('[data-line="' + b.closest('[data-line]').dataset.line + '"] [data-step="' + k + '"]')
      ?.focus({ preventScroll: true })
  }
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(text)
      msg('Lista copiada!')
    } catch {
      prompt('Copie sua lista', text)
    }
  }
  $('#review').onclick = async (e) => {
    const before = text
    e.currentTarget.disabled = true
    $('#reviewStatus').textContent = 'Consultando a loja…'
    const ok = await sync(true)
    if (!$('#reviewStatus')) return
    if (!ok) {
      $('#reviewStatus').textContent = 'Sem conexão. Tente novamente.'
      $('#review').disabled = false
      return
    }
    const now = summary()
    if (!now.valid || !phone() || before !== now.text) {
      $('#reviewStatus').textContent = 'A lista mudou. Confira os valores e os itens antes de continuar.'
      return
    }
    $('#review').outerHTML =
      '<a class="btn wide" id="send" href="' +
      esc(wa(now.text, phone())) +
      '">' +
      ico('wa') +
      'Enviar pelo WhatsApp</a>'
    $('#reviewStatus').textContent = 'Preços conferidos. Revise o total e envie sua mensagem.'
    setTimeout(() => {
      if ($('#send')) drawBag()
    }, 60000)
  }
}
$$('.basket').forEach(
  (b) =>
    (b.onclick = () => {
      modal('Minha cesta', '<div id="bagBody"></div>')
      drawBag()
    }),
)
countCart()
