<script setup>
import { ref, computed } from 'vue'
import { UserRound, Mail, LockKeyhole, Eye, EyeOff, ArrowRight, X, ShieldCheck, Heart, ShoppingBag, CheckCircle2 } from 'lucide-vue-next'
const emit = defineEmits(['close','favorites','cart','signed-in'])
const mode = ref('login')
const visible = ref(false)
const name = ref('')
const email = ref('')
const password = ref('')
const confirm = ref('')
const agreed = ref(false)
const attempted = ref(false)
const submitted = ref(false)
const title = computed(() => mode.value === 'login' ? 'Hesabınıza daxil olun' : mode.value === 'register' ? 'Yeni hesab yaradın' : 'Şifrəni bərpa edin')
const emailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()))
const passwordValid = computed(() => password.value.length >= 8)
function switchMode(next) { mode.value = next; attempted.value = false; submitted.value = false; password.value = ''; confirm.value = '' }
function submit() {
  attempted.value = true
  if (!emailValid.value || (mode.value !== 'reset' && !passwordValid.value) || (mode.value === 'register' && (!name.value.trim() || confirm.value !== password.value || !agreed.value))) return
  if (mode.value === 'reset') { submitted.value = true; return }
  emit('signed-in', { name: name.value.trim() || email.value.trim().split('@')[0], email: email.value.trim().toLowerCase() })
  password.value = ''
  confirm.value = ''
}
</script>

<template>
  <div class="account-overlay" @click.self="emit('close')">
    <section class="account-panel" role="dialog" aria-modal="true" aria-labelledby="account-title">
      <div class="account-aside">
        <div class="account-orb"><UserRound :size="43" :stroke-width="1.35"/></div>
        <span class="account-kicker">HEROHOME TECH</span>
        <h2>Texnologiya seçiminiz<br><em>bir addım yaxında.</em></h2>
        <p>Sevdiyiniz məhsulları izləyin, seçimlərinizi rahatlıqla idarə edin.</p>
        <div class="account-perks"><span><Heart :size="17"/> Sevimli seçimləriniz</span><span><ShoppingBag :size="17"/> Səbətiniz bir yerdə</span><span><ShieldCheck :size="17"/> Rahat alış təcrübəsi</span></div>
        <div class="account-aside-glow"></div>
      </div>
      <div class="account-content">
        <button class="account-close" @click="emit('close')" aria-label="Bağla"><X :size="21"/></button>
        <div class="account-heading"><span class="account-overline">ŞƏXSİ KABİNET</span><h2 id="account-title">{{ title }}</h2><p>{{ mode === 'login' ? 'E-poçt ünvanınız və şifrənizlə davam edin.' : mode === 'register' ? 'Məlumatlarınızı daxil edərək hesab yaradın.' : 'E-poçt ünvanınızı daxil edin.' }}</p></div>
        <template v-if="submitted"><div class="account-notice success"><CheckCircle2 :size="27"/><div><b>E-poçt ünvanı yoxlanıldı</b><span>Bərpa e-poçtu göndərilmədi. Hesab xidməti qoşulduqdan sonra bu funksiya işləyəcək.</span></div></div><button class="account-submit" @click="switchMode('login')">Giriş ekranına qayıt <ArrowRight :size="18"/></button></template>
        <template v-else>
          <div v-if="mode !== 'reset'" class="account-tabs" role="tablist" aria-label="Hesab əməliyyatı"><button :class="{active:mode==='login'}" @click="switchMode('login')" role="tab" :aria-selected="mode==='login'">Daxil ol</button><button :class="{active:mode==='register'}" @click="switchMode('register')" role="tab" :aria-selected="mode==='register'">Qeydiyyat</button></div>
          <form class="account-form" @submit.prevent="submit" novalidate>
            <label v-if="mode==='register'"><span>Ad və soyad</span><div class="account-field"><UserRound :size="18"/><input v-model="name" autocomplete="name" placeholder="Adınızı və soyadınızı yazın" :aria-invalid="attempted&&!name.trim()"></div><small v-if="attempted&&!name.trim()" class="field-error">Ad və soyadınızı daxil edin.</small></label>
            <label><span>E-poçt ünvanı</span><div class="account-field"><Mail :size="18"/><input v-model="email" type="email" autocomplete="email" inputmode="email" placeholder="ad@numune.az" :aria-invalid="attempted&&!emailValid"></div><small v-if="attempted&&!emailValid" class="field-error">Düzgün e-poçt ünvanı daxil edin.</small></label>
            <label v-if="mode!=='reset'"><span>Şifrə</span><div class="account-field"><LockKeyhole :size="18"/><input v-model="password" :type="visible?'text':'password'" :autocomplete="mode==='login'?'current-password':'new-password'" placeholder="Ən azı 8 simvol" :aria-invalid="attempted&&!passwordValid"><button type="button" @click="visible=!visible" :aria-label="visible?'Şifrəni gizlət':'Şifrəni göstər'"><EyeOff v-if="visible" :size="18"/><Eye v-else :size="18"/></button></div><small v-if="attempted&&!passwordValid" class="field-error">Şifrə ən azı 8 simvol olmalıdır.</small></label>
            <label v-if="mode==='register'"><span>Şifrəni təkrarlayın</span><div class="account-field"><LockKeyhole :size="18"/><input v-model="confirm" :type="visible?'text':'password'" autocomplete="new-password" placeholder="Şifrəni yenidən yazın" :aria-invalid="attempted&&confirm!==password"></div><small v-if="attempted&&confirm!==password" class="field-error">Şifrələr uyğun gəlmir.</small></label>
            <button v-if="mode==='login'" type="button" class="account-text-link" @click="switchMode('reset')">Şifrəni unutmusunuz?</button>
            <label v-if="mode==='register'" class="account-consent"><input v-model="agreed" type="checkbox"><span>Hesab yaratmaq üçün məlumatlarımın işlənməsinə razıyam.</span></label><small v-if="mode==='register'&&attempted&&!agreed" class="field-error">Davam etmək üçün razılıq verin.</small>
            <button class="account-submit" type="submit">{{ mode==='login'?'Daxil ol':mode==='register'?'Hesab yarat':'Bərpa et' }} <ArrowRight :size="18"/></button>
          </form>
          <button v-if="mode==='reset'" class="account-back" @click="switchMode('login')">Girişə qayıt</button>
          <div class="account-notice"><ShieldCheck :size="17"/><span>Bu, demo profildir: məlumat yalnız bu brauzer sessiyasında qalır. Şifrə saxlanılmır və serverdə yoxlanılmır.</span></div>
        </template>
        <div class="account-quick"><button @click="emit('favorites')"><Heart :size="16"/> Sevimlilərim</button><button @click="emit('cart')"><ShoppingBag :size="16"/> Səbətim</button></div>
      </div>
    </section>
  </div>
</template>
