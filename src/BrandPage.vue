<script setup>
import { ref, computed } from 'vue'
import { ArrowUpRight, Search, Sparkles, PackageCheck, ChevronRight } from 'lucide-vue-next'
const props = defineProps({ products: { type: Array, required: true } })
const emit = defineEmits(['home', 'select', 'catalog'])
const search = ref('')
const palette = { Apple:['#d9e2eb','#eff3f7'], Samsung:['#c4d8f3','#edf4fc'], Sony:['#d8d2e8','#f3effa'], JBL:['#f8d7c3','#fff0e5'], DeLonghi:['#e5d8c8','#faf2e9'] }
const brands = computed(() => [...new Set(props.products.map(product => product.brand))].sort((a,b) => a.localeCompare(b)).map(name => ({name, items:props.products.filter(product => product.brand===name), colors:palette[name]||['#d9e6e2','#f4f8f6']})))
const visible = computed(() => brands.value.filter(brand => brand.name.toLocaleLowerCase('az').includes(search.value.trim().toLocaleLowerCase('az'))))
</script>

<template>
  <section class="wrap brands-page">
    <div class="breadcrumbs"><button @click="emit('home')">Ana səhifə</button><ChevronRight :size="14"/>Brendlər</div>
    <div class="brands-hero"><div class="brands-hero-copy"><span class="overline"><Sparkles :size="15"/> HEROHOME KOLLEKSİYASI</span><h1>Sevdiyiniz brendlər.<br><em>Seçim sizindir.</em></h1><p>Kataloqdakı brendləri bir yerdə kəşf edin və hər brendin məhsullarına bir toxunuşla baxın.</p><button @click="emit('catalog')">Bütün məhsullara bax <ArrowUpRight :size="18"/></button><div class="brands-hero-metrics"><span><b>{{brands.length}}</b> brend</span><i></i><span><b>{{products.length}}</b> seçilmiş məhsul</span></div></div><div class="brands-hero-art" aria-hidden="true"><span class="brands-stage-ring ring-one"></span><span class="brands-stage-ring ring-two"></span><div class="brand-showcase showcase-one"><img :src="products[0]?.image" alt=""><span>APPLE</span></div><div class="brand-showcase showcase-two"><img :src="products[2]?.image" alt=""><span>SONY</span></div><div class="brand-showcase showcase-three"><img :src="products[3]?.image" alt=""><span>SAMSUNG</span></div><span class="brand-spark spark-one"><Sparkles :size="18"/></span><span class="brand-spark spark-two"><Sparkles :size="13"/></span></div></div>
    <div class="brands-toolbar"><div><span class="overline">BRENDLƏR</span><h2>Brendə görə kəşf edin</h2><p>{{brands.length}} brend · {{products.length}} nümunə məhsul</p></div><label class="brands-search"><Search :size="18"/><input v-model="search" type="search" placeholder="Brend axtarın" aria-label="Brend axtarın"></label></div>
    <div v-if="visible.length" class="brand-card-grid"><button v-for="brand in visible" :key="brand.name" class="brand-card" :style="{'--brand-start':brand.colors[0],'--brand-end':brand.colors[1]}" @click="emit('select',brand.name)"><div class="brand-card-art"><span>{{brand.name}}</span><img :src="brand.items[0].image" :alt="brand.items[0].name" loading="lazy"></div><div class="brand-card-body"><div><h3>{{brand.name}}</h3><small><PackageCheck :size="14"/> {{brand.items.length}} məhsul</small></div><span class="brand-card-arrow"><ArrowUpRight :size="20"/></span></div><p>{{[...new Set(brand.items.map(item=>item.category))].join(' · ')}}</p></button></div>
    <div v-else class="brand-empty"><Search :size="34"/><h3>Brend tapılmadı</h3><p>Başqa adla yenidən axtarın.</p><button @click="search=''">Axtarışı sıfırla</button></div>
    <p class="brands-disclaimer">Brend adları kataloqdakı nümunə məhsullara əsaslanır. Rəsmi tərəfdaşlıq və məhsul mövcudluğu barədə məlumat verilmir.</p>
  </section>
</template>
