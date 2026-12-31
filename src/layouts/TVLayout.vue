<template>
  <q-layout view="lHh Lpr lFf" class="bg-image">
    <q-header
      v-if="game.gameName"
      class="bg-blue-grey text-white"
    >
      <q-toolbar>
        <q-toolbar-title>
          {{ game.gameName }}
        </q-toolbar-title>

        <q-space/>

        <q-btn
          label="Закончить игру"
          outline
          @click="endGame"
        />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view
        :game="game"
        :gamers="gamers"
        :is-game-loaded="isGameLoaded"
        :game-state="gameState"
        @get-game-status="getGameStatus"
      />
    </q-page-container>

    <q-footer
      v-if="gamers.length"
      class="bg-yellow-3 text-black"
    >
      <q-toolbar>
        <q-btn
          v-if="!gameState.isInProgress && gameState.isActive && !gameState.isFinished"
          label="Запустить игру"
          color="positive"
          @click="continuePoem"
        />

        <q-btn
          v-if="gameState.isInProgress && game.poemLinePosition !== gamers.length"
          label="Следующий этап"
          color="black"
          :disable="!isPoemLineFinishSubmittedAll"
          outline
          @click="continuePoem"
        />

        <q-btn
          v-if="gameState.isInProgress && game.poemLinePosition === gamers.length"
          label="Перейти к чтению"
          color="black"
          outline
          @click="finishGame"
        />

        <span
          v-if="secondsAutoContinue"
          class="q-pl-md"
        >
          Автоматический переход через {{ secondsAutoContinue }} сек.
        </span>

        <q-space/>

        <q-toolbar-title
          shrink
        >
          Этап: {{ game.poemLinePosition }}/{{ gamers.length }}
        </q-toolbar-title>
      </q-toolbar>
    </q-footer>
  </q-layout>
</template>

<script>
import { defineComponent } from 'vue'
import { useWebSocket } from "quasar";

export default defineComponent({
  name: 'TVLayout',
  data() {
    return {
      game:                {
        gameId:           0,
        gameName:         '',
        isFinished:       false,
        poemLinePosition: 0,
      },
      gamers:              [],
      isGameLoaded:        false,
      secondsAutoContinue: null,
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

        if (this.isPoemLineFinishSubmittedAll) {
          this.automaticContinuePoem();
        }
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

    async continuePoem() {
      try {
        await this.$api.post('/poems/continue');
      }
      catch (e) {
        const { data } = e.response;

        if (data.message === 'not ready') {
          this.$warning('Не все игроки закончили текущую строку', {
            position: 'center',
          })
        }
        else {
          console.error(e.message);
          this.$error('Произошла ошибка');
        }
      }
    },

    async wsConnect() {
      useWebSocket(
        '/api/games/ws',
        {
          onMessage: async (data) => {
            try {
              const jsonData = JSON.parse(data);
              const { message } = jsonData;

              let toReloadGameStatus = false;

              if (message.startsWith('game ')) {
                // Уже перезагружено
              }
              else {
                toReloadGameStatus = true;
              }

              if (toReloadGameStatus) {
                await this.getGameStatus();
              }
            }
            catch (e) {
              console.error(e.message);
            }
          },
        }
      )
    },

    async finishGame() {
      try {
        await this.$api.post('/games/finish');
        await this.getGameStatus();
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при завершении игры');
      }
    },

    async endGame() {
      try {
        await this.$api.post('/games/end');
        this.clearData();
        await this.getGameStatus();
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при окончании игры');
      }
    },

    automaticContinuePoem() {
      if (this.isPoemLineFinishSubmittedAll) {
        let countDownDate = new Date();
        countDownDate.setSeconds(countDownDate.getSeconds() + 15);
        countDownDate = countDownDate.getTime();

        const countdown = setInterval(async () => {
          if (this.isPoemLineFinishSubmittedAll) {
            const now = new Date().getTime();
            const distance = countDownDate - now;

            this.secondsAutoContinue = Math.round((distance % (1000 * 60)) / 1000);

            if (distance < 0) {
              clearInterval(countdown);
              this.secondsAutoContinue = null;

              if (this.gamers.length === this.game.poemLinePosition) {
                await this.finishGame();
              }
              else {
                await this.continuePoem();
              }
            }
          }
          else {
            clearInterval(countdown);
            this.secondsAutoContinue = null;
          }
        }, 1000)
      }
    },

    clearData() {
      this.game = {
        gameId:           0,
        gameName:         '',
        isFinished:       false,
        poemLinePosition: 0,
      }
      this.gamers = [];
      this.isGameLoaded = false;
    }
  },

  async created() {
    await this.getGameStatus();
    await this.wsConnect();
  },

  computed: {
    gameState() {
      let isActive = false;
      let isInProgress = false;
      let isFinished = false;

      if (this.game.gameId) {
        isActive = true;

        if (this.game.isFinished) {
          isFinished = true;
        }
        else if (this.game.poemLinePosition >= 1) {
          isInProgress = true;
        }
      }

      return {
        isActive,
        isInProgress,
        isFinished,
      }
    },

    isPoemLineFinishSubmittedAll() {
      let value = false;

      if (
        this.gameState.isInProgress
        && this.gamers.length > 0
        && this.gamers[0].isPoemLineFinishSubmittedAll
      ) {
        value = true;
      }

      return value;
    }
  },

  unmounted() {
    this.clearData();
  },
})
</script>

<style>
.bg-image {
  background-image: url("/backgrounds/tv-background.webp");
  background-size: cover;
}
</style>
