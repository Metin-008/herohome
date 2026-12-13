import { ref, computed, onMounted, onUnmounted } from 'vue'

export function useStoreMotion() {
  const paused = ref(false)
  try { paused.value = localStorage.getItem('herohome-motion-paused') === 'true' } catch {}
  const reduced = ref(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const pageHidden = ref(document.hidden)
  const showDock = ref(window.scrollY > 450)
  const motionOn = computed(() => !paused.value && !reduced.value && !pageHidden.value)
  const cartFlash = ref(null)
  const heartFlash = ref(null)
  const cartPulse = ref(0)
  const heartPulse = ref(0)
  const timers = new Set()
  let cartTimer, heartTimer
  const later = (fn, ms) => { const timer = setTimeout(() => { timers.delete(timer); fn() }, ms); timers.add(timer); return timer }
  const clear = timer => { clearTimeout(timer); timers.delete(timer) }
  function toggleMotion() {
    paused.value = !paused.value
    try { localStorage.setItem('herohome-motion-paused', String(paused.value)) } catch {}
  }
  function celebrate(kind, product) {
    if (kind === 'cart') {
      clear(cartTimer); cartFlash.value = product.id
      cartTimer = later(() => cartFlash.value = null, 1300)
    } else {
      clear(heartTimer); heartFlash.value = product.id
      heartTimer = later(() => heartFlash.value = null, 1000)
    }
    if (kind === 'cart') cartPulse.value++
    else heartPulse.value++
  }
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  const onPreference = e => { reduced.value = e.matches }
  const onScroll = () => showDock.value = window.scrollY > 450
  const onVisibility = () => { pageHidden.value = document.hidden }
  onMounted(() => { media.addEventListener('change',onPreference); window.addEventListener('scroll',onScroll,{passive:true}); document.addEventListener('visibilitychange',onVisibility) })
  onUnmounted(() => { timers.forEach(clearTimeout); media.removeEventListener('change',onPreference); window.removeEventListener('scroll',onScroll); document.removeEventListener('visibilitychange',onVisibility) })
  return { paused, reduced, motionOn, showDock, cartFlash, heartFlash, cartPulse, heartPulse, toggleMotion, celebrate }
}
