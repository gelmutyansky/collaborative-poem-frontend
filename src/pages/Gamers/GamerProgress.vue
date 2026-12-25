<template>
  <q-layout
    view="hHh lpR fFf"
  >
    <GamerHeader
      :player-name="gamer.playerName"
      @disconnected="getGameStatus"
    />

    <q-page-container>
      <q-page
        class="content-end"
      >
        <div
          class="q-px-md"
        >
          <q-chat-message
            v-for="message in messages"
            v-bind="message"
            :key="message.id"
            size="10"
            text-color="white"
            :bgColor="message.sent ? 'blue-10' : 'dark'"
          >
            <template
              v-if="message.avatarText"
              #avatar
            >
              <q-avatar
                color="grey"
                class="q-message-avatar"
                :class="message.sent ? 'q-message-avatar--sent' : 'q-message-avatar--received'"
                text-color="white"
              >
                {{ message.avatarText }}
              </q-avatar>
            </template>
          </q-chat-message>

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
        class="column q-pb-lg q-px-md"
      >
        <q-btn
          label="Исправить предыдущую строку"
          class="q-mb-md"
          icon="mdi-arrow-u-left-top"
          :disable="!isStartSent"
          :color="isStartSent ? 'negative' : 'grey-8'"
          flat
          @click="unsubmitPoemLine"
        />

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
import GamerHeader from "@/components/GamerHeader.vue";

export default defineComponent({
  name: 'GamerProgress',
  components: { GamerHeader },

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
      },
      poemLinePosition: 0,
    }
  },
  props:    {},
  methods:  {
    async getGameStatus(refreshDialogMessages = false) {
      try {
        const {
          data: {
                  message: {
                             game,
                             gamers,
                           }
                }
        } = await this.$api.get('/games/status');

        if (
          gamers.length !== 1
          || game.isFinished
          || game.poemLinePosition === 0
        ) {
          // this.clearData();
          this.$router.push({ name: 'GamerPage' });
          return;
        }

        const previousPoemLinePosition = this.poemLinePosition;
        this.poemLinePosition = game.poemLinePosition;
        this.gamer = gamers[0];

        if (
          refreshDialogMessages
          || previousPoemLinePosition !== game.poemLinePosition
        ) {
          await this.getDialogMessages();
        }
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении статуса игры');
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

        if (dialogMessages.length > 0) {
          for (const [ index, dialogMessage ] of dialogMessages.entries()) {
            const existingMessage = this.messages?.[index];

            if (existingMessage) {
              if (dialogMessage.id === existingMessage.id) {
                if (dialogMessage.text.length === existingMessage.text.length) {
                  // предполагаем, что всё одинаково и ничего не меняем
                }
                else {
                  if (dialogMessage.text.length > existingMessage.text.length) {
                    existingMessage.text.push(dialogMessage.text[dialogMessage.text.length - 1]);
                  }
                  else {
                    existingMessage.text.pop();
                  }
                }
              }
              else {
                this.messages[index] = dialogMessage;
              }
            }
            else {
              this.messages.push(dialogMessage);
            }
          }
        }
        else {
          this.messages.length = 0;
        }

        if (this.isFinishSent) {
          await this.pingGameStatus();
        }
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении строк текущего стихотворения')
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

        await this.getGameStatus(true);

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


        await this.getGameStatus(true);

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
        }
        else {
          await this.$api.post('/poems/lines/start/unsubmit');
          this.poemLineStart = removedMessage[0];
        }

        await this.getGameStatus(true);
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при отмене отправки строки')
      }
    },

    async pingGameStatus() {
      if (!this.isFinishSent) {
        return;
      }

      try {
        await this.getGameStatus();

        if (this.isFinishSent) {
          setTimeout(this.pingGameStatus, 1000)
        }
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при пинге статуса игры');
      }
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
          if (isFreshPoem) {
            text = 'Продолжайте начатое стихотворение и введите вторую строку. Только её увидит следующий игрок и будет рифмовать по ней'
          }
          else {
            text = 'Продолжайте стихотворение и введите вторую строку. Рифмовать с прошлой не надо, но по ней будет рифмовать следующий игрок';
          }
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
  async created() {
    await this.getGameStatus(true);
  },
  unmounted() {
    this.poemLineStart = '';
    this.poemLineFinish = '';
    this.messages = [];
    this.gamer = {
      playerName:                '',
      isPoemLineStartSubmitted:  false,
      isPoemLineFinishSubmitted: false,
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
