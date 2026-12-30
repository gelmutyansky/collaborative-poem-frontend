<template>
  <q-dialog
    v-model="isOpen"
    position="top"
    transition-show="scale"
    transition-hide="scale"
    transition-duration="400"
    @hide="closeDialog"
  >
    <q-layout
      style="width: 700px"
      class="bg-dark-page"
      view="Lhh lpR fff"
    >
      <GamerHeader
        v-bind="gamer"
        show-close
        @close="closeDialog"
      />

      <q-page-container>
        <q-page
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
      </q-page-container>
    </q-layout>
  </q-dialog>
</template>

<script>
import { defineComponent } from "vue";
import GamerHeader from "@/components/GamerHeader.vue";
import GamerChatMessage from "@/components/GamerChatMessage.vue";

export default defineComponent({
  name: 'TVDialogMessages',
  components: { GamerChatMessage, GamerHeader },

  data() {
    return {
      isOpen:         false,
      messages:       [],
      hiddenMessages: [],
      isShowAuthors:  false,
      gamer:          {
        playerId:   0,
        playerName: '',
        avatarUrl:  null,
      },
    }
  },

  methods: {
    async openDialog(gamer) {
      let messages = [];
      let hidden = [];
      let isOpen = false;

      try {
        const {
          playerId
        } = gamer;

        const {
          data: {
                  message: {
                             dialogMessages,
                             hiddenMessages,
                           }
                }
        } = await this.$api.get(`/poems/lines/dialog/all/${ playerId }`);

        messages = dialogMessages;
        hidden = hiddenMessages;
        isOpen = true;
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при получении строк стихотворения')
      }

      if (isOpen) {
        this.gamer = gamer;
        this.messages = messages;
        this.hiddenMessages = hidden;
        this.isOpen = true;
      }
      else {
        this.closeDialog();
      }
    },

    closeDialog() {
      this.isOpen = false;
      this.messages = [];
      this.hiddenMessages = [];
      this.isShowAuthors = false;
      this.gamer = {
        playerId:   0,
        playerName: '',
        avatarUrl:  null,
      };
    }
  },
})
</script>

<style>
.bg-dark-page {
  background: #121212;
}
</style>
