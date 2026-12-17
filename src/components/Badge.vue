<script setup>
import { STATUS } from '@/utils'
defineProps({ value: String })
</script>

<template>
  <span class="badge" :class="STATUS[value]?.[1]">{{ STATUS[value]?.[0] ?? value }}</span>
</template>