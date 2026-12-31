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
    async getGameStatus() {
      try {
        const response = await this.$api.get('/games/status');

        this.$emit('reroute', response)
      }
      catch (e) {
        const { data } = e.response;

        if (data.message === 'game not active') {
          // Остаёмся на этой странице
        }
        else {
          console.error(e.message);
          this.$error('Ошибка при получении статуса игры');
        }
      }
    },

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
    await this.getGameStatus();
    await this.wsConnect();
  }
})
</script>
