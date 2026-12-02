<template>
  <q-page>
    <div
      v-if="hasActiveGame"
    >
      <GamerChoose
        v-if="gamerMode.canChoose"
        :gamers="gamers"
        @reload-status="getGameStatus"
      />

      <template
        v-else-if="gamerMode.canPlay"
      >
        <div
          v-if="game.isFinished"
        >
          <!-- Чтение поэмы -->
        </div>

        <div
          v-else-if="game.poemLinePosition === 0"
        >
          <!-- todo: Ожидайте начала игры; Загрузить аватарку -->
        </div>

        <div
          v-else
        >
          <!-- todo: Сама игра: получение предыдущей строки; отправка своей строки; пинг состояния -->
        </div>
      </template>

      <template
        v-else-if="gamerMode.canDisconnect"
      >
        <!-- todo: Возможность выйти по большой кнопке -->
      </template>
    </div>

    <div
      v-else
    >

    </div>
  </q-page>
</template>

<script>
import { defineComponent } from 'vue';
import GamerChoose from "@/components/GamerChoose.vue";

export default defineComponent({
  name: 'PlayerPage',
  components: { GamerChoose },

  data() {
    return {
      game:            {
        gameId:           0,
        gameName:         '',
        isFinished:       false,
        poemLinePosition: 0,
        hasPoems:         false,
      },
      gamers:          [
        // {
        //   gamerId: 0,
        //   playerId: 0,
        //   playerName: '',
        //   isPoemLineSubmitted: false,
        // }
      ],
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
      }
      catch (e) {
        const { data } = e.response;

        if (data.message === 'game not active') {
          // Игра не активна
        }
        else {
          console.error(e.message);
          this.$error('Ошибка при получении статуса игры');
        }
      }
    },
  },

  created() {
    this.getGameStatus();
  },

  computed: {
    hasActiveGame() {
      return Boolean(this.game.gameId);
    },

    gamerMode() {
      let canChoose = false;
      let canPlay = false;
      let canDisconnect = false;

      if (this.gamers.length > 0) {
        if (this.gamers.length > 1) {
          canChoose = true;
        }
        else {
          canPlay = true;
        }
      }
      else {
        canDisconnect = true;
      }

      return {
        canChoose,
        canPlay,
        canDisconnect,
      }
    },
  },

  watch: {
    selectedGamerId() {
      console.log(JSON.stringify(this.selectedGamerId))
    }
  }
})
</script>
