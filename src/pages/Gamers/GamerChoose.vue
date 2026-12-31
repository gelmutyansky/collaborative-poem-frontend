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
        label="Выберите себя:"
        label-color="white"
        :options="gamers"
        option-value="gamerId"
        option-label="playerName"
        class="q-pb-lg"
        filled
        emit-value
        map-options
      >
        <template
          #option="scope"
        >
          <q-item
            v-bind="scope.itemProps"
          >
            <q-item-section avatar>
              <GamerAvatar
                :player-name="scope.opt.playerName"
                :avatar-url="scope.opt.avatarUrl"
              />
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ scope.opt.playerName }}</q-item-label>
            </q-item-section>
          </q-item>
        </template>
      </q-select>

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
import { useWebSocket } from "quasar";
import GamerAvatar from "@/components/GamerAvatar.vue";

export default defineComponent({
  name:       'GamerChoose',
  components: { GamerAvatar },

  data() {
    return {
      selectedGamerId: null,
      gamers:          [],
    }
  },

  methods: {
    async getGameStatus() {
      try {
        const response = await this.$api.get('/games/status')

        const {
          data: {
                  message: {
                             gamers,
                           }
                }
        } = response;

        if (gamers.length === 0) {
          await this.$api.post('/gamers/disconnect');
          await this.getGameStatus();
          return;
        }

        if (gamers.length === 1) {
          // Мы не должны быть на этой странице, возвращаем обратно
          this.$emit('reroute', response)
          return;
        }

        this.gamers = gamers;
      }
      catch (e) {
        this.$emit('reroute');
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

        this.$emit('reroute');
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при подключении');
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

              const gameChangedMessages = [ 'game started', 'game ended', 'game restarted' ]

              if (gameChangedMessages.includes(message)) {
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
  },

  emits: [ 'reroute' ],

  async created() {
    await this.getGameStatus();
    await this.wsConnect();
  },

  unmounted() {
    this.selectedGamerId = null;
    this.gamers = [];
  },
})
</script>
