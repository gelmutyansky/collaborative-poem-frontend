<template>
  <q-page
    class="content-center"
  >
    <q-form
      class="column q-pa-md"
      @submit="connect"
    >
      <q-select
        v-model="selectedGamerId"
        label="Выберите себя"
        label-color="white"
        :options="gamers"
        option-value="gamerId"
        option-label="playerName"
        class="q-pb-lg"
        filled
        emit-value
        map-options
      />

      <q-btn
        label="Подключиться"
        color="positive"
        type="submit"
      />
    </q-form>
  </q-page>
</template>

<script>
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'GamerChoose',
  data() {
    return {
      selectedGamerId: null,
      gamers:          [],
    }
  },
  methods: {
    async getGameStatus() {
      try {
        const {
          data: {
                  message: {
                             gamers,
                           }
                }
        } = await this.$api.get('/games/status');

        if (gamers.length <= 1) {
          // Мы не должны быть на этой странице, возвращаем обратно
          this.$router.push({ name: 'GamerPage' });
          return;
        }

        this.gamers = gamers;
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении статуса игры');
      }
    },

    async connect() {
      if (!this.selectedGamerId) {
        this.$warning('Выберите себя в выпадающем списке');
        return;
      }

      try {
        await this.$api.post('/gamers/connect', {
          gamerId: this.selectedGamerId,
        });

        this.$router.push({ name: 'GamerPage' });
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при подключении');
      }
    }
  },

  async created() {
    await this.getGameStatus();
  },

  unmounted() {
    this.selectedGamerId = null;
    this.gamers = [];
  },
})
</script>
