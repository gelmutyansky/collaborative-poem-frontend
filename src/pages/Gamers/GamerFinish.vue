<template>
  <q-layout
    view="hHh lpR fFf"
  >
    <GamerHeader
      :player-name="playerName"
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
          size="lg"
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

export default defineComponent({
  name:       'GamerFinish',
  components: { GamerChatMessage, GamerHeader },

  data() {
    return {
      messages:       [],
      hiddenMessages: [],
      isShowPoem:     false,
      isShowAuthors:  false,
      playerName:     '',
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

        if (gamers.length !== 1 || !game.isFinished) {
          this.$router.push({ name: 'GamerPage' });
          return;
        }

        this.playerName = gamers[0].playerName;

        await this.getDialogMessagesAll();
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении статуса игры');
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
  },

  async created() {
    await this.getGameStatus();
  },

  unmounted() {
    this.messages = [];
    this.isShowPoem = false;
    this.isShowAuthors = false;
    this.playerName = '';
  }
})

</script>

<style>
.bg-dark-page {
  background: #121212;
}
</style>
