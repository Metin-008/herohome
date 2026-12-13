<script setup>
import { computed, ref, watch } from 'vue'
import { ArrowLeft, ArrowUpRight, Check, ChevronRight, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Truck, X } from 'lucide-vue-next'

const props = defineProps({ product: { type: Object, required: true }, related: { type: Array, default: () => [] }, favorites: { type: Array, default: () => [] }, cartCount: { type: Number, default: 0 } })
const emit = defineEmits(['close', 'add', 'favorite', 'select', 'info', 'cart'])
const quantity = ref(1)
const activeTab = ref('features')
const page = ref(null)
const details = ref(null)
const money = value => new Intl.NumberFormat('az-AZ', { maximumFractionDigits: 0 }).format(value)
const discount = computed(() => Math.round((1 - props.product.price / props.product.old) * 100))
watch(() => props.product.id, () => { quantity.value = 1; activeTab.value = 'features'; page.value?.scrollTo({ top: 0, behavior: 'smooth' }) })
function add(event) { emit('add', props.product, quantity.value, event); quantity.value = 1 }
function goToDetails(tab) { activeTab.value = tab; details.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
</script>

<template>
  <div ref="page" class="pv-overlay" role="dialog" aria-modal="true" :aria-label="product.name">
    <header class="pv-topbar">
      <div class="pv-container pv-topbar-inner">
        <button class="pv-back" @click="emit('close')"><ArrowLeft :size="19"/> Mağazaya qayıt</button>
        <span class="pv-topbrand"><img src="/logo.jpeg" alt=""/> herohome<span>.az</span></span>
        <button class="pv-topcart" @click="emit('cart')"><ShoppingBag :size="18"/> Səbət <b>{{cartCount}}</b></button>
        <button class="pv-close" @click="emit('close')" aria-label="Bağla"><X :size="21"/></button>
      </div>
    </header>

    <div class="pv-container">
      <nav class="pv-breadcrumb" aria-label="Məhsul yolu"><button @click="emit('close')">Mağaza</button><ChevronRight :size="14"/><span>{{product.category}}</span><ChevronRight :size="14"/><strong>{{product.name}}</strong></nav>
      <div class="pv-layout">
        <div class="pv-main">
          <div class="pv-primary">
            <section class="pv-gallery" aria-label="Məhsul şəkli"><span class="pv-badge">{{product.badge}}</span><img :src="product.image" :alt="product.name"/><div class="pv-gallery-caption">Məhsul şəkli təqdimat məqsədlidir</div></section>
            <section class="pv-overview"><span class="pv-kicker">{{product.brand}} / {{product.category}}</span><h1>{{product.name}}</h1><p class="pv-variant">{{product.sub}}</p><div class="pv-rule"></div><h2>Önə çıxan xüsusiyyətlər</h2><ul><li v-for="spec in product.spec" :key="spec"><Check :size="17"/>{{spec}}</li></ul><button class="pv-detail-link" @click="goToDetails('features')">Bütün xüsusiyyətlərə bax <ArrowUpRight :size="17"/></button><div class="pv-overview-note"><ShieldCheck :size="18"/><span>Bu məhsul nümunə kataloqda göstərilir. Satış şərtləri mağaza tərəfindən təsdiqlənəcək.</span></div></section>
          </div>
          <section ref="details" class="pv-details"><div class="pv-tabs" role="tablist" aria-label="Məhsul məlumatı"><button role="tab" :aria-selected="activeTab==='features'" :class="{active:activeTab==='features'}" @click="activeTab='features'">Xüsusiyyətlər</button><button role="tab" :aria-selected="activeTab==='description'" :class="{active:activeTab==='description'}" @click="activeTab='description'">Təsvir</button></div><div v-if="activeTab==='features'" class="pv-detail-panel" role="tabpanel"><h2>{{product.name}} — xüsusiyyətlər</h2><div class="pv-spec-row"><span>Brend</span><strong>{{product.brand}}</strong></div><div class="pv-spec-row"><span>Kateqoriya</span><strong>{{product.category}}</strong></div><div class="pv-spec-row"><span>Variant</span><strong>{{product.sub}}</strong></div><h3 class="pv-spec-heading">Əsas göstəricilər</h3><ul class="pv-spec-list"><li v-for="spec in product.spec" :key="spec"><Check :size="17"/>{{spec}}</li></ul></div><div v-else class="pv-detail-panel pv-description" role="tabpanel"><h2>{{product.name}} haqqında</h2><p>{{product.name}} {{product.category.toLocaleLowerCase('az')}} bölməsində təqdim olunur. {{product.sub}} variantına baxırsınız.</p><p>Məhsulun əsas xüsusiyyətləri: {{product.spec.join(', ')}}. Şəkil və məlumatlar ilkin təqdimat üçündür; sifariş verməzdən əvvəl real model və mövcudluğu mağaza ilə dəqiqləşdirin.</p></div></section>
          <section v-if="related.length" class="pv-related"><div class="pv-related-head"><h2>Bənzər seçimlər</h2><span>{{product.category}}</span></div><div class="pv-related-grid"><button v-for="item in related" :key="item.id" @click="emit('select',item)"><img :src="item.image" :alt="item.name"/><span>{{item.brand}}</span><strong>{{item.name}}</strong><b>{{money(item.price)}} ₼</b></button></div></section>
        </div>
        <aside class="pv-buy"><div class="pv-buy-head"><span>HEROhOME SEÇİMİ</span><button :class="{saved:favorites.includes(product.id)}" @click="emit('favorite',product,$event)" :aria-label="favorites.includes(product.id)?'Sevimlilərdən çıxar':'Sevimlilərə əlavə et'"><Heart :size="20" :fill="favorites.includes(product.id)?'currentColor':'none'"/></button></div><div class="pv-buy-name">{{product.name}}</div><div class="pv-price"><del>{{money(product.old)}} ₼</del><strong>{{money(product.price)}} <small>₼</small></strong><span>−{{discount}}% endirim</span></div><div class="pv-quantity-label"><span>Miqdar</span><strong>Cəmi {{money(product.price*quantity)}} ₼</strong></div><div class="pv-buy-actions"><div class="pv-stepper" aria-label="Məhsul sayı"><button @click="quantity=Math.max(1,quantity-1)" :disabled="quantity===1" aria-label="Sayı azalt"><Minus :size="16"/></button><output aria-live="polite">{{quantity}}</output><button @click="quantity=Math.min(10,quantity+1)" :disabled="quantity===10" aria-label="Sayı artır"><Plus :size="16"/></button></div><button class="pv-add" @click="add"><ShoppingBag :size="18"/> {{quantity}} ədəd səbətə əlavə et</button></div><div class="pv-buy-divider"></div><button class="pv-help" @click="emit('info','Çatdırılma')"><Truck :size="20"/><span><b>Çatdırılma</b><small>Şərtlərə bax</small></span><ChevronRight :size="16"/></button><button class="pv-help" @click="emit('info','Zəmanət və geri qaytarma')"><ShieldCheck :size="20"/><span><b>Zəmanət və geri qaytarma</b><small>Şərtlərə bax</small></span><ChevronRight :size="16"/></button><p class="pv-demo">Nümunə məhsul və qiymət. Real mövcudluq, çatdırılma və ödəniş şərtləri təsdiqlənməlidir.</p></aside>
      </div>
    </div>
  </div>
</template>
