<template>
  <div
    class="flex column full-width content-center justify-evenly"
  >
    <q-form
      class="q-gutter-md"
      style="max-width: 500px;"
      @submit="startGame"
    >
      <q-input
        v-model="gameName"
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

    <q-form
      v-if="games.length > 0"
      class="q-gutter-md"
      style="max-width: 500px;"
      @submit="restartGame"
    >
      <q-select
        v-model="selectedGame"
        label="Архивные игры"
        label-color="white"
        :options="games"
        option-value="gameId"
        option-label="gameName"
        style="width: 500px;"
        filled
      >
        <template
          #option="scope"
        >
          <q-item
            v-bind="scope.itemProps"
          >
            <q-item-section>
              <q-item-label>{{ scope.opt.gameName }}</q-item-label>
              <q-item-label caption>{{
                  new Date(scope.opt.createDate).toLocaleString("ru-RU", {
                    year:   'numeric',
                    month:  'long',
                    day:    '2-digit',
                    hour:   '2-digit',
                    minute: '2-digit',
                  })
                }}
              </q-item-label>
            </q-item-section>
          </q-item>
        </template>
      </q-select>

      <q-btn
        label="Открыть игру"
        color="primary"
        size="xl"
        type="submit"
      />
    </q-form>
  </div>
</template>

<script>
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'TVInactive',
  data() {
    return {
      gameName:        '',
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
      games:           [
        // {
        //   gameId: 0,
        //   gameName: '',
        //   createDate: ''
        // }
      ],
      selectedGame:    null,
    }
  },
  methods: {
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
      if (!this.gameName) {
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
          gameName:  this.gameName,
          playerIds: playerIds,
        });

        this.$emit('reload-status');
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при запуске игры')
      }
    },

    async getInactiveGames() {
      try {
        const {
          data: {
                  message: {
                             games,
                           }
                }
        } = await this.$api.get('/games/inactive');

        this.games = games;
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении архива игр')
      }
    },

    async restartGame() {
      try {
        await this.$api.post('/games/restart', {
          gameId: this.selectedGame.gameId,
        })

        this.$emit('reload-status')
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при запуске архивной игры')
      }
    }
  },

  emits: [ 'reload-status' ],

  mounted() {
    this.getPlayersList();
    this.getInactiveGames();
  },

  unmounted() {
    this.gameName = '';
    this.selectedPlayers = [];
    this.players = [];
    this.games = [];
    this.selectedGame = null;
  }
})
</script>
