function storiesFor(g) {
  return visible()
    .filter(
      (p) =>
        active(p) &&
        p.story !== false &&
        (g === groups[0]
          ? p.offer
          : g === groups[4]
            ? p.fresh
            : g === groups[5]
              ? p.combo || p.cat === g
              : g === groups[6]
                ? p.special
                : p.cat === g),
    )
    .sort((a, b) => (a.order || 0) - (b.order || 0))
}
function renderStories() {
  $('#stories').innerHTML = availableGroups()
    .map((g, i) => {
      const list = storiesFor(g)
      if (!data.stories.includes(g) || !list.length) return ''
      const cover = list.find((p) => +p.img === [1, 3, 4, 5, 6, -1, 0][i]) || list[0]
      return (
        '<button class="bubble" data-g="' +
        i +
        '"><span><img alt="" src="' +
        pic(cover) +
        '"></span>' +
        g +
        '</button>'
      )
    })
    .join('')
}
$('#stories').onclick = (e) => {
  const b = e.target.closest('.bubble')
  if (b) showStory(availableGroups()[b.dataset.g])
}
async function showStory(g) {
  await sync(true)
  let index = 0,
    held = false,
    paused = quiet(),
    elapsed = 0,
    last = 0,
    startX = 0
  const list = storiesFor(g)
  if (!data.stories.includes(g) || !list.length) return msg('Nenhuma oferta ativa.')
  const d = modal(
    g,
    '<div class="progress"></div><button id="pause" class="flat"></button><div id="frame"></div><div class="flex"><button class="circle" id="previous" aria-label="Anterior">←</button><button class="circle" id="next" aria-label="Próximo">→</button></div>',
    'story',
  )
  d.id = 'story'
  const pause = () => {
    $('#pause').textContent = paused ? 'Continuar' : 'Pausar'
  }
  pause()
  $('#pause').onclick = () => {
    paused = !paused
    pause()
  }
  function draw() {
    if (index >= list.length) return d.close()
    index = Math.max(0, index)
    elapsed = 0
    last = performance.now()
    const p = list[index]
    $('.progress').innerHTML = list
      .map((_, i) => '<span><i style="width:' + (i < index ? 100 : 0) + '%"></i></span>')
      .join('')
    $('#frame').innerHTML =
      `<div class="touch"><img draggable="false" src="${pic(p)}" alt="${esc(p.name)}"></div><h3>${esc(p.name)}</h3><p>${money(p.price)} / ${esc(p.unit)}</p><div class="flex"><button id="put">${ico('plus')} Adicionar à cesta</button><a class="circle" href="${esc(shareProduct(p))}" aria-label="Compartilhar no WhatsApp">${ico('wa')}</a></div>`
    $('#put').onclick = (e) => addCart(p.id, e.currentTarget)
    const touch = $('.touch')
    let when
    touch.onpointerdown = (e) => {
      when = performance.now()
      startX = e.clientX
      held = true
      if (e.isTrusted) touch.setPointerCapture(e.pointerId)
    }
    touch.onpointerup = (e) => {
      held = false
      let dx = e.clientX - startX
      if (performance.now() - when < 300 || Math.abs(dx) > 48) {
        index += Math.abs(dx) > 48 ? (dx < 0 ? 1 : -1) : e.clientX < innerWidth / 2 ? -1 : 1
        draw()
      }
    }
    touch.onpointercancel = () => (held = false)
  }
  $('#previous').onclick = () => {
    index--
    draw()
  }
  $('#next').onclick = () => {
    index++
    draw()
  }
  d.onkeydown = (e) => {
    if (e.key === 'ArrowRight') $('#next').click()
    if (e.key === 'ArrowLeft') $('#previous').click()
  }
  draw()
  function step(t) {
    if (!d.open) return
    if (!held && !paused && !document.hidden) elapsed += Math.min(t - last, 90)
    last = t
    d.querySelectorAll('.progress i')[index].style.width = Math.min(100, elapsed / 65) + '%'
    if (elapsed >= 6500) {
      index++
      draw()
    }
    requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
