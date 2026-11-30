<template>
  <q-layout view="lHh Lpr lFf" class="bg-image">
    <q-page-container>
      <router-view/>
    </q-page-container>
  </q-layout>
</template>

<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'TVLayout'
})
</script>

<style>
.bg-image {
  background-image: url("/backgrounds/tv-background.webp");
  background-size: cover;
}
</style>
