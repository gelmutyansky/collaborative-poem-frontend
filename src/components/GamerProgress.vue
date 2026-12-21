<template>
  <q-layout
    view="hHh lpR fFf"
  >
    <q-header>
      <q-toolbar>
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
        class="content-end"
      >
        <div
          class="q-px-md"
          v-if="messages.length > 0"
        >
          <q-chat-message
            v-for="message in messages"
            v-bind="message"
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
        </div>

        <div
          v-else-if="poemLinePosition === 1"
          class="text-center q-pb-sm"
        >
          Придумайте первую строку для стихотворения
        </div>
      </q-page>
    </q-page-container>

    <q-footer
      class="bg-dark-page"
    >
      <div class="q-pa-md">
        <q-input
          v-if="!isSubmitted"
          ref="inputPoemLine"
          v-model="poemLine"
          class="full-width"
          placeholder="Введите строку"
          type="text"
          autocapitalize="on"
          enterkeyhint="send"
          spellcheck="true"
          @focus="showSendButton = false"
          @blur="showSendButton = true"
          @keyup.enter="submitPoemLine"
          filled
        >
          <template #after>
            <q-btn
              v-if="showSendButton"
              icon="send"
              color="primary"
              type="submit"
              round
              @click="submitPoemLine"
            />
          </template>
        </q-input>

        <q-btn
          v-else
          label="Отменить и исправить"
          class="full-width"
          color="negative"
          icon="mdi-arrow-u-left-top"
          style="min-height: 56px"
          @click="unSubmitPoemLine"
        >
        </q-btn>
      </div>
    </q-footer>
  </q-layout>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: 'GamerProgress',
  data() {
    return {
      poemLine:       this.$q.localStorage.useStorage('poemLine', {
        default: () => '',
      }),
      messages:       [],
      showSendButton: true,
    }
  },
  props:    {
    reloadStatus:     {
      type: Function,
    },
    poemLinePosition: {
      type: Number,
    }
  },
  methods:  {
    addMessage(
      {
        text = '',
        isHidden = false,
        isSent = false,
        avatarText = ''
      }
    ) {
      let bgColor = 'dark'; // 'blue-grey-10',
      let textColor = 'white';

      if (isSent) {
        bgColor = 'blue-10';
      }
      else if (isHidden) {
        text = '(скрыто)';
        textColor = 'grey';
      }

      this.messages.push({
        sent:       isSent,
        text:       [ text ],
        bgColor:    bgColor,
        textColor:  textColor,
        avatarText: avatarText,
        size:       '10',
      });
    },

    async getCurrentPoemLines() {
      this.messages.length = 0;

      try {
        const {
          data: {
                  message: {
                             previousPoemLine,
                             currentPoemLine,
                           }
                }
        } = await this.$api.get('/poems/lines/current');

        for (let i = 1; i < this.poemLinePosition; i++) {
          let isHidden = true;
          let text = '';
          const avatarText = `${ i }`;

          if (i === this.poemLinePosition - 1) {
            isHidden = false;
            text = previousPoemLine;
          }

          this.addMessage({ text, isHidden, avatarText })
        }

        if (currentPoemLine) {
          this.addMessage({
            text:   currentPoemLine,
            isSent: true,
          })

          await this.pingGameStatus();
        }
      }
      catch (e) {
        console.error(e.message);
        // this.error(e, 'Ошибка при получении строк текущего стихотворения')
      }
    },

    async submitPoemLine() {
      if (this.isSubmitted) {
        return;
      }

      if (this.poemLine.length === 0) {
        this.$warning('Введите строку для отправки',);
      }

      this.showSendButton = true;

      try {
        await this.$api.post('/poems/lines/submit', {
          poemLine: this.poemLine,
        })

        this.addMessage({
          text:   this.poemLine,
          isSent: true,
        })

        this.poemLine = '';

        await this.pingGameStatus();
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при отправке строки')
      }
    },

    async unSubmitPoemLine() {
      if (!this.isSubmitted) {
        return;
      }

      try {
        await this.$api.post('/poems/lines/unsubmit');

        const removedMessage = this.messages.pop();

        this.poemLine = removedMessage.text[0];
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при отмене отправки строки')
      }
    },

    async pingGameStatus() {
      if (!this.isSubmitted) {
        return;
      }

      try {
        const success = await this.reloadStatus();

        if (success && this.isSubmitted) {
          setTimeout(this.pingGameStatus, 1000)
        }
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении статуса игры');
      }
    },

    async disconnect() {
      try {
        await this.$api.post('/gamers/disconnect');

        await this.reloadStatus();
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при выходе');
      }
    },
  },
  computed: {
    isSubmitted() {
      let value = false;

      if (this.messages.length > 0) {
        value = this.messages[this.messages.length - 1].sent;
      }

      return value;
    }
  },
  created() {
    this.getCurrentPoemLines();
  }
})

</script>

<style>
.bg-dark-page {
  background: #121212;
}
</style>
