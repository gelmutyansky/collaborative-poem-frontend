<template>
  <q-page
    class="flex content-center justify-center"
  >
    Ожидайте начала игры...
  </q-page>
</template>

<script>
import { defineComponent } from 'vue';
import { useWebSocket } from "quasar";

export default defineComponent({
  name:    'GamerInactive',
  methods: {
    async wsConnect() {
      useWebSocket(
        '/api/games/ws',
        {
          onMessage: () => this.$emit('reroute'),
        }
      )
    },
  },

  async created() {
    await this.wsConnect();
  }
})
</script>
