import { ref, computed, onMounted, onUnmounted } from 'vue'

export function useStoreMotion() {
  const paused = ref(false)
  try { paused.value = localStorage.getItem('herohome-motion-paused') === 'true' } catch {}
  const reduced = ref(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const pageHidden = ref(document.hidden)
  const showDock = ref(window.scrollY > 450)
  const motionOn = computed(() => !paused.value && !reduced.value && !pageHidden.value)
  const flights = ref([])
  const cartFlash = ref(null)
  const heartFlash = ref(null)
  const cartPulse = ref(0)
  const heartPulse = ref(0)
  const timers = new Set()
  let serial = 0, cartTimer, heartTimer
  const later = (fn, ms) => { const timer = setTimeout(() => { timers.delete(timer); fn() }, ms); timers.add(timer); return timer }
  const clear = timer => { clearTimeout(timer); timers.delete(timer) }
  function toggleMotion() {
    paused.value = !paused.value
    try { localStorage.setItem('herohome-motion-paused', String(paused.value)) } catch {}
    if (paused.value) flights.value = []
  }
  function celebrate(kind, product, event) {
    if (kind === 'cart') {
      clear(cartTimer); cartFlash.value = product.id
      cartTimer = later(() => cartFlash.value = null, 1300)
    } else {
      clear(heartTimer); heartFlash.value = product.id
      heartTimer = later(() => heartFlash.value = null, 1000)
    }
    if (!motionOn.value) return
    const source = event?.currentTarget?.getBoundingClientRect()
    const targets = [...document.querySelectorAll(`[data-motion-target="${kind}"]`)]
    const target = targets.find(el => {
      const rect = el.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.bottom <= window.innerHeight
    })?.getBoundingClientRect()
    const pulse = () => { if (kind === 'cart') cartPulse.value++; else heartPulse.value++ }
    if (!source || !target) { pulse(); return }
    const id = ++serial
    const x = source.left + source.width / 2, y = source.top + source.height / 2
    const dx = target.left + target.width / 2 - x, dy = target.top + target.height / 2 - y
    flights.value = [...flights.value.slice(-4), {id, kind, image: product.image, style:{left:`${x}px`,top:`${y}px`,'--dx':`${dx}px`,'--dy':`${dy}px`,'--mid-x':`${dx*.45}px`,'--mid-y':`${dy*.45-65}px`}}]
    later(() => { flights.value = flights.value.filter(f => f.id !== id); pulse() }, 760)
  }
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  const onPreference = e => { reduced.value = e.matches; if(e.matches) flights.value = [] }
  const onScroll = () => showDock.value = window.scrollY > 450
  const onVisibility = () => { pageHidden.value = document.hidden; if(document.hidden) flights.value = [] }
  onMounted(() => { media.addEventListener('change',onPreference); window.addEventListener('scroll',onScroll,{passive:true}); document.addEventListener('visibilitychange',onVisibility) })
  onUnmounted(() => { timers.forEach(clearTimeout); media.removeEventListener('change',onPreference); window.removeEventListener('scroll',onScroll); document.removeEventListener('visibilitychange',onVisibility) })
  return { paused, reduced, motionOn, flights, showDock, cartFlash, heartFlash, cartPulse, heartPulse, toggleMotion, celebrate }
}
