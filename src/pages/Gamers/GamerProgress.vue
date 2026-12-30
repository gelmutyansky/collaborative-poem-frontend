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
        class="content-end"
      >
        <div
          class="q-px-md"
        >
          <GamerChatMessage
            :messages="messages"
          />

          <q-chat-message
            v-if="chatHint"
            :label="chatHint"
          />
        </div>
      </q-page>
    </q-page-container>

    <q-footer
      class="bg-dark-page"
    >
      <div
        class="column q-pb-lg q-px-md q-pt-md"
      >
        <div class="flex justify-center">
          <q-btn
            label="Исправить предыдущую строку"
            class="q-mb-md"
            icon="mdi-arrow-u-left-top"
            :disable="!isStartSent"
            :color="isStartSent ? 'negative' : 'grey-8'"
            flat
            @click="unsubmitPoemLine"
          />
        </div>

        <q-input
          v-if="!isStartSent"
          v-model="poemLineStart"
          type="text"
          autocapitalize="on"
          enterkeyhint="send"
          spellcheck="true"
          placeholder="Введите первую строку"
          filled
          @keyup.enter="submitPoemLineStart"
        />

        <q-input
          v-else-if="!isFinishSent"
          v-model="poemLineFinish"
          type="text"
          autocapitalize="on"
          enterkeyhint="send"
          spellcheck="true"
          placeholder="Введите вторую строку"
          filled
          @keyup.enter="submitPoemLineFinish"
        />

        <q-input
          v-else
          model-value=""
          disable
          filled
        />
      </div>
    </q-footer>
  </q-layout>
</template>

<script>
import { defineComponent } from "vue";
import { useWebSocket } from "quasar";
import GamerHeader from "@/components/GamerHeader.vue";
import GamerChatMessage from "@/components/GamerChatMessage.vue";

export default defineComponent({
  name:       'GamerProgress',
  components: { GamerChatMessage, GamerHeader },

  data() {
    return {
      poemLineStart:    this.$q.localStorage.useStorage('poemLineStart', {
        default: () => '',
      }),
      poemLineFinish:   this.$q.localStorage.useStorage('poemLineFinish', {
        default: () => '',
      }),
      messages:         [],
      gamer:            {
        playerName:                '',
        isPoemLineStartSubmitted:  false,
        isPoemLineFinishSubmitted: false,
        avatarUrl:                 null,
      },
      poemLinePosition: 0,
    }
  },

  methods: {
    async getGameStatus() {
      try {
        const response = await this.$api.get('/games/status')

        const {
          data: {
                  message: {
                             game,
                             gamers,
                           }
                }
        } = response;

        if (
          gamers.length !== 1
          || game.isFinished
          || game.poemLinePosition === 0
        ) {
          this.$emit('reroute', response);
          return;
        }

        this.poemLinePosition = game.poemLinePosition;
        this.gamer = gamers[0];
      }
      catch (e) {
        this.$emit('reroute');
      }
    },

    async getDialogMessages() {
      try {
        const {
          data: {
                  message: {
                             dialogMessages,
                           }
                }
        } = await this.$api.get('/poems/lines/dialog');

        this.messages = dialogMessages;
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении строк текущего стихотворения');
        this.messages = [];
      }
    },

    async submitPoemLineStart() {
      if (this.isStartSent) {
        return;
      }

      if (this.poemLineStart.length === 0) {
        this.$warning('Введите строку для отправки');
      }

      try {
        await this.$api.post(`/poems/lines/start/submit`, {
          poemLine: this.poemLineStart,
        })

        this.gamer.isPoemLineStartSubmitted = true;
        await this.getDialogMessages();

        this.poemLineStart = '';
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при отправке строки')
      }
    },

    async submitPoemLineFinish() {
      if (this.isFinishSent) {
        return;
      }

      if (this.poemLineFinish.length === 0) {
        this.$warning('Введите строку для отправки',);
      }

      try {
        await this.$api.post(`/poems/lines/finish/submit`, {
          poemLine: this.poemLineFinish,
        })

        this.gamer.isPoemLineFinishSubmitted = true;
        await this.getDialogMessages();

        this.poemLineFinish = '';
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при отправке строки')
      }
    },

    async unsubmitPoemLine() {
      if (!this.isStartSent) {
        return;
      }

      try {
        const removedMessage = this.messages[this.messages.length - 1].text;

        if (this.isFinishSent) {
          await this.$api.post('/poems/lines/finish/unsubmit');
          this.poemLineFinish = removedMessage[1];
          this.gamer.isPoemLineFinishSubmitted = false;
        }
        else {
          await this.$api.post('/poems/lines/start/unsubmit');
          this.poemLineStart = removedMessage[0];
          this.gamer.isPoemLineStartSubmitted = false;
        }

        await this.getDialogMessages();
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при отмене отправки строки')
      }
    },

    async wsConnect() {
      useWebSocket(
        '/api/games/ws',
        {
          onMessage: async (data) => {
            try {
              const jsonData = JSON.parse(data);
              const { message, playerId } = jsonData;

              let toReloadGameStatus = false;

              if (playerId) {
                if (+this.gamer.playerId === +playerId) {
                  // Наш ивент
                  if (message.startsWith('poem line')) {
                    // Пропускаем события, так как уже обновили данные
                  }
                  else {
                    toReloadGameStatus = true;
                  }
                }
                else {
                  // Чужой ивент, перезагружать статус не надо
                }
              }
              else {
                // Глобальный ивент
                toReloadGameStatus = true;
              }

              if (toReloadGameStatus) {
                await this.getGameStatus();
                await this.getDialogMessages();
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

  computed: {
    isStartSent() {
      return this.gamer.isPoemLineStartSubmitted;
    },

    isFinishSent() {
      return this.gamer.isPoemLineFinishSubmitted;
    },

    chatHint() {
      let text = ''
      if (this.isFinishSent) {
        text = 'Ожидайте продолжения...';
      }
      else {
        const isFreshPoem = this.poemLinePosition === 1;

        if (this.isStartSent) {
          text = 'Продолжайте стихотворение и введите вторую строку. Следующий игрок будет рифмовать по ней';
        }
        else {
          if (isFreshPoem) {
            text = 'Начните стихотворение и введите первую строку'
          }
          else {
            text = 'Продолжайте стихотворение и введите первую строку. Она должна рифмоваться с чужой выше'
          }
        }
      }

      return text;
    },
  },

  emits: [ 'reroute' ],

  async created() {
    await this.getGameStatus();
    await this.getDialogMessages();
    await this.wsConnect();
  },

  unmounted() {
    this.poemLineStart = '';
    this.poemLineFinish = '';
    this.messages = [];
    this.gamer = {
      playerName:                '',
      isPoemLineStartSubmitted:  false,
      isPoemLineFinishSubmitted: false,
      avatarUrl:                 null,
    }
    this.poemLinePosition = 0;
  }
})

</script>

<style>
.bg-dark-page {
  background: #121212;
}
</style>
