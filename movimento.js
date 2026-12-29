const stage = $('.stage'),
  scene = $('.scene'),
  pieces = $$('.piece')
let started = false
function fillScene() {
  started = true
  scene.classList.add('ready')
  if (quiet()) return
  pieces.forEach((el, i) => {
    el.getAnimations().forEach((a) => a.cancel())
    const frames = []
    for (let j = 0; j <= 48; j++) {
      let t = j / 48,
        s = t / 0.7,
        u = (t - 0.7) / 0.3
      let y = s < 1 ? -245 * (1 - s * s) : -Math.abs(Math.sin(u * Math.PI * 1.8)) * 14 * (1 - u) ** 1.8
      let x = (i % 2 ? 1 : -1) * 38 * (1 - Math.min(s, 1)) ** 1.4
      frames.push({
        transform: 'translate(' + x + '%,' + y + '%) rotate(' + (i % 2 ? 1 : -1) * 28 * (1 - t) ** 2 + 'deg)',
        opacity: Math.min(1, t * 5),
        filter:
          'drop-shadow(1px ' +
          (4 - y * 0.095) +
          'px ' +
          (4 - y * 0.08) +
          'px rgba(58,24,0,' +
          0.33 * t +
          '))',
      })
    }
    el.animate(frames, { duration: 780 + i * 12, delay: 260 + i * 190, fill: 'backwards' })
  })
}
scene.onclick = $('#replay').onclick = fillScene
Promise.allSettled(pieces.map((e) => e.decode())).then(() => {
  if (!started) fillScene()
})
let pending = false,
  dx = 0,
  dy = 0
function tilt() {
  if (pending || quiet()) return
  pending = true
  requestAnimationFrame(() => {
    pending = false
    if (scrollY > 1000) return
    stage.style.setProperty('--dx', dx + 'px')
    stage.style.setProperty('--dy', dy + 'px')
    stage.style.setProperty('--sy', Math.min(scrollY * 0.055, 26) + 'px')
  })
}
stage.onpointermove = (e) => {
  if (e.pointerType === 'touch') return
  let r = stage.getBoundingClientRect()
  dx = ((e.clientX - r.left) / r.width - 0.5) * 17
  dy = ((e.clientY - r.top) / r.height - 0.5) * 12
  tilt()
}
stage.onpointerleave = () => {
  dx = dy = 0
  tilt()
}
window.addEventListener('scroll', tilt, { passive: true })
let installPrompt
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  installPrompt = e
})
$('#install').onclick = async () => {
  if (installPrompt) {
    await installPrompt.prompt()
    installPrompt = null
  } else
    modal(
      'Instalar aplicativo',
      demo
        ? '<p>A instalação estará disponível na versão publicada em HTTPS.</p>'
        : '<p>No iPhone, use Compartilhar no Safari e escolha “Adicionar à Tela de Início”. No Chrome, abra o menu e procure “Instalar aplicativo” ou “Adicionar à tela inicial”.</p>',
    )
}
