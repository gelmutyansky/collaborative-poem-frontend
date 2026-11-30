<template>

  <q-page>
    <div
      v-if="hasActiveGame"
    >
      <!-- todo: 1. до начала игры: кнопка начала игры; пинг статуса; показ аватарок -->
      <!-- todo: 2. во время игры: пинг статуса, переход на след раунд; показ завершенности поэмы; показ на какой линии поэмы -->
      <!-- todo: 3. в конце игры: открытие поэм для чтения  -->
    </div>

    <div
      v-else
      class="column window-height justify-center content-center"
    >
      <q-form
        class="q-gutter-md"
        style="max-width: 500px;"
        @submit="startGame"
      >
        <q-input
          v-model="game.gameName"
          label="Название игры"
          label-color="white"
          style="width: 500px;"
          filled
        />

        <q-select
          v-model="selectedPlayers"
          label="Участники"
          label-color="white"
          :options="players"
          option-value="playerId"
          option-label="playerName"
          style="width: 500px;"
          multiple
          filled
          use-input
          use-chips
          @new-value="createPlayer"
        />

        <q-btn
          label="Начать игру"
          color="primary"
          size="xl"
          type="submit"
        />
      </q-form>


    </div>
  </q-page>
</template>

<script>
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'TVPage',
  // components: {},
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

      // До начала игры
      selectedPlayers: [
        // {
        //   playerId: 0,
        //   playerName: ''
        // },
      ],
      players:         [
        // {
        //   playerId: 0,
        //   playerName: ''
        // },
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
          await this.getPlayersList()
        }
        else {
          console.error(e.message);
          this.$error('Ошибка при получении статуса игры');
        }
      }
    },

    async getPlayersList() {
      try {
        const {
          data: {
                  message: {
                             players,
                           }
                }
        } = await this.$api.get('/players/list');

        this.players = players;
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении списка участников');
      }
    },

    async createPlayer(playerName, done) {
      if (playerName.length !== 0) {
        const exitingPlayer = this.players.find(player => player.playerName === playerName);

        if (exitingPlayer) {
          done(exitingPlayer, 'add-unique')
        }
        else {
          try {
            const {
              data: {
                      message: {
                                 player,
                               }
                    }
            } = await this.$api.post('/players/create', {
              playerName: playerName,
            });

            this.players.push(player);
            done(player, 'add-unique');
          }
          catch (e) {
            console.error(e.message);
            this.$error('Ошибка при получении создании участника');
          }
        }
      }
    },

    async startGame() {
      if (!this.game.gameName) {
        this.$warning('Введите название игры')
        return;
      }

      if (this.selectedPlayers.length < 2) {
        this.$warning('Необходимо минимум 2 участника для начала игры')
        return;
      }

      const playerIds = this.selectedPlayers.map(player => player.playerId);

      try {
        await this.$api.post('/games/start', {
          gameName:  this.game.gameName,
          playerIds: playerIds,
        });

        await this.getGameStatus();
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при запуске игры')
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
