<template>
  <router-view />
</template>

<script>
import { defineComponent } from 'vue';

export default defineComponent({
  name:    'GamerPage',
  methods: {
    async getGameStatus() {
      try {
        const {
          data: {
                  message: {
                             game,
                             gamers,
                           }
                }
        } = await this.$api.get('/games/status');

        if (gamers.length > 1) {
          this.$router.push({ name: 'GamerChoose' });
        }
        else if (gamers.length === 0) {
          console.log('no gamer')
          //  todo: Возможность выйти по большой кнопке
        }
        else if (game.isFinished) {
          // todo: Экран чтения поэмы
          console.log('is finished')
        }
        else if (game.poemLinePosition === 0) {
          // todo: Ожидайте начала игры; Загрузить аватарку?
          console.log('not started')
        }
        else {
          this.$router.push({ name: 'GamerProgress' });
        }
      }
      catch (e) {
        const { data } = e.response;

        if (data.message === 'game not active') {
          // todo: игра не активна ?
        }
        else {
          console.error(e.message);
          this.$error('Ошибка при получении статуса игры');
        }
      }
    }
  },
  async created() {
    await this.getGameStatus();
  }
})

</script>
