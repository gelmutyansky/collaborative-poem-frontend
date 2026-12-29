<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <router-view
        @reroute="getGameStatus"
      />
    </q-page-container>
  </q-layout>
</template>

<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name:    'GamerLayout',
  methods: {
    async getGameStatus(response = null) {
      try {
        if (!response) {
          response = await this.$api.get('/games/status');
        }

        const {
          data: {
                  message: {
                             game,
                             gamers,
                           }
                }
        } = response;

        if (gamers.length > 1) {
          this.$router.push({ name: 'GamerChoose' });
        }
        else if (gamers.length === 0) {
          console.log('no gamer')
          //  todo: Возможность выйти по большой кнопке
        }
        else if (game.isFinished) {
          this.$router.push({ name: 'GamerFinish' });
        }
        else if (game.poemLinePosition === 0) {
          this.$router.push({ name: 'GamerPrepare' });
        }
        else {
          this.$router.push({ name: 'GamerProgress' });
        }
      }
      catch (e) {
        const { data } = e.response;

        if (data.message === 'game not active') {
          this.$router.push({ name: 'GamerInactive' });
        }
        else {
          console.error(e.message);
          this.$error('Ошибка при получении статуса игры');
        }
      }
    }
  }
})
</script>

<style>

</style>
