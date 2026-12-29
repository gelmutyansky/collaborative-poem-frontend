<template>
  <router-view/>
</template>

<script>
import { defineComponent } from 'vue';

export default defineComponent({
  name:    'GamerPage',
  async created() {
    this.$emit('reroute')
  },
  emits: [ 'reroute' ]
})

</script>
