<script setup>
import { Sun, Sunset, Moon, Stars } from 'lucide-vue-next'
const props = defineProps({ modelValue: { type: String, default: 'day' } })
const emit = defineEmits(['update:modelValue'])
const modes = [
  { id: 'day', label: 'Gündüz görünüşü', icon: Sun },
  { id: 'dusk', label: 'Axşam görünüşü', icon: Sunset },
  { id: 'night', label: 'Gecə görünüşü', icon: Moon },
]
function choose(mode) { emit('update:modelValue', mode) }
function onKeydown(event) {
  const index = modes.findIndex(mode => mode.id === props.modelValue)
  const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: 2 }[event.key]
  if (next === undefined) return
  event.preventDefault()
  const target = (next + modes.length) % modes.length
  choose(modes[target].id)
  event.currentTarget.querySelectorAll('button')[target]?.focus()
}
</script>

<template>
  <div class="theme-switch" :class="`theme-switch-${modelValue}`" role="group" aria-label="Sayt görünüşünü seçin" @keydown="onKeydown">
    <span class="theme-thumb" aria-hidden="true"><Sun v-if="modelValue==='day'" :size="20"/><Sunset v-else-if="modelValue==='dusk'" :size="20"/><span v-else class="theme-moon"><Moon :size="19"/><Stars :size="10"/></span></span>
    <button v-for="mode in modes" :key="mode.id" type="button" :aria-label="mode.label" :aria-pressed="modelValue===mode.id" :title="mode.label" @click="choose(mode.id)"><component :is="mode.icon" :size="16" :stroke-width="1.7"/></button>
  </div>
</template>
