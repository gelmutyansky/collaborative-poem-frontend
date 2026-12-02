<template>
  <q-page
    v-if="isGameLoaded"
  >
    <div
      v-if="hasActiveGame"
    >
      <!-- todo: 1. до начала игры: кнопка начала игры; пинг статуса; показ аватарок -->
      <!-- todo: 2. во время игры: пинг статуса, переход на след раунд; показ завершенности поэмы; показ на какой линии поэмы -->
      <!-- todo: 3. в конце игры: открытие поэм для чтения  -->
    </div>

    <template
      v-else
    >
      <TVInactive
        @reload-status="getGameStatus"
      />
    </template>

  </q-page>
</template>

<script>
import { defineComponent } from 'vue';
import TVInactive from "@/components/TVInactive.vue";

export default defineComponent({
  name: 'TVPage',
  components: { TVInactive },
  data() {
    return {
      game:   {
        gameId:           0,
        gameName:         '',
        isFinished:       false,
        poemLinePosition: 0,
        hasPoems:         false,
      },
      gamers: [
        // {
        //   gamerId: 0,
        //   playerId: 0,
        //   playerName: '',
        //   isPoemLineSubmitted: false,
        // }
      ],
      isGameLoaded: false,
    }
  },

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

        this.game = game;
        this.gamers = gamers;

        this.isGameLoaded = true;
      }
      catch (e) {
        const { data } = e.response;

        if (data.message === 'game not active') {
          this.isGameLoaded = true;
        }
        else {
          console.error(e.message);
          this.$error('Ошибка при получении статуса игры');
        }
      }
    },

    async endGame() {
    },


    async finishGame() {
    },
  },

  created() {
    this.getGameStatus();
  },

  computed: {
    hasActiveGame() {
      return Boolean(this.game.gameId);
    },
  },
})

</script>
