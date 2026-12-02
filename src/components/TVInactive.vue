<template>
  <div
    class="column window-height justify-center content-center"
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
      ]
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
  },

  emits: [ 'reload-status' ],

  mounted() {
    this.getPlayersList();
  },

  unmounted() {
    this.gameName = '';
    this.selectedPlayers = [];
    this.players = [];
  }
})
</script>
