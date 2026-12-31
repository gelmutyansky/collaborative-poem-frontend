<template>
  <q-layout
    view="hHh lpR fFf"
  >
    <GamerHeader
      v-bind="gamer"
      show-disconnect
      @disconnected="getGameStatus"
    />

    <q-page-container>
      <q-page
        v-if="isShowPoem"
        class="content-center"
      >
        <div
          class="q-px-md"
        >
          <GamerChatMessage
            :messages="isShowAuthors ? messages : hiddenMessages"
            @click="isShowAuthors = !isShowAuthors"
          />
        </div>
      </q-page>

      <q-page
        v-else
        class="flex content-center justify-center "
      >
        <q-btn
          label="Показать стихотворение"
          size="md"
          icon="mdi-eye"
          color="positive"
          @click="isShowPoem = true"
        />
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script>
import { defineComponent } from "vue";
import GamerHeader from "@/components/GamerHeader.vue";
import GamerChatMessage from "@/components/GamerChatMessage.vue";
import { useWebSocket } from "quasar";

export default defineComponent({
  name:       'GamerFinish',
  components: { GamerChatMessage, GamerHeader },

  data() {
    return {
      messages:       [],
      hiddenMessages: [],
      isShowPoem:     false,
      isShowAuthors:  false,
      gamer:          {
        playerName: '',
        avatarUrl:  null,
      },
    }
  },

  methods: {
    async getGameStatus() {
      try {
        const response = await this.$api.get('/games/status');

        const {
          data: {
                  message: {
                             game,
                             gamers,
                           }
                }
        } = response

        if (gamers.length !== 1 || !game.isFinished) {
          this.$emit('reroute', response);
          return;
        }

        this.gamer = gamers[0];

        await this.getDialogMessagesAll();
      }
      catch (e) {
        this.$emit('reroute');
      }
    },

    async getDialogMessagesAll() {
      let messages = [];
      let hidden = [];

      try {
        const {
          data: {
                  message: {
                             dialogMessages,
                             hiddenMessages,
                           }
                }
        } = await this.$api.get('/poems/lines/dialog/all');

        messages = dialogMessages;
        hidden = hiddenMessages;
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении строк стихотворения')
      }

      this.messages = messages;
      this.hiddenMessages = hidden;
    },

    async wsConnect() {
      useWebSocket(
        '/api/games/ws',
        {
          onMessage: () => this.getGameStatus(),
        }
      )
    }
  },

  emits: [ 'reroute' ],

  async created() {
    await this.getGameStatus();
    await this.wsConnect();
  },

  unmounted() {
    this.messages = [];
    this.isShowPoem = false;
    this.isShowAuthors = false;
    this.gamer = {
      playerName: '',
      avatarUrl:  null,
    };
  }
})

</script>
