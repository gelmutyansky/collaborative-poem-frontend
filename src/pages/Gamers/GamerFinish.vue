<template>
  <q-layout
    view="hHh lpR fFf"
  >
    <q-header>
      <q-toolbar>
        <q-toolbar-title>
          <!-- todo: аватарка? -->
          {{ playerName }}
        </q-toolbar-title>
        <q-space/>
        <q-btn
          label="Выйти"
          flat
          @click="disconnect"
        />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <q-page
        v-if="isShowPoem"
        class="content-center"
      >
        <div
          class="q-px-md"
        >
          <q-chat-message
            v-for="message in messages"
            v-bind="message"
            size="10"
            text-color="white"
            :bgColor="message.sent ? 'blue-10' : 'dark'"
            :name="isShowAuthors ? message.playerName : ''"
            @click="isShowAuthors = !isShowAuthors"
          >
            <!-- todo: avatar -->
            <template
              v-if="isShowAuthors"
              #avatar
            >
              <q-avatar
                color="grey"
                class="q-message-avatar"
                :class="message.sent ? 'q-message-avatar--sent' : 'q-message-avatar--received'"
                text-color="white"
              >
                {{ message.playerName[0] }}
              </q-avatar>
            </template>
          </q-chat-message>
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

export default defineComponent({
  name: 'GamerFinish',

  data() {
    return {
      messages:      [],
      isShowPoem:    false,
      isShowAuthors: false,
      playerName:    '',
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

      try {
        const {
          data: {
                  message: {
                             dialogMessages,
                           }
                }
        } = await this.$api.get('/poems/lines/dialog/all');

        messages = dialogMessages;
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении строк стихотворения')
      }

      this.messages = messages;
    },

    async disconnect() {
      try {
        await this.$api.post('/gamers/disconnect');
        await this.getGameStatus();
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при выходе');
      }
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
