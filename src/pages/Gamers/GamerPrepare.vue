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
        class="content-center"
      >
        <GamerAvatarUploader
          :gamer="gamer"
        />
      </q-page>
    </q-page-container>

  </q-layout>
</template>

<script>
import { defineComponent } from "vue";
import GamerHeader from "@/components/GamerHeader.vue";
import GamerAvatarUploader from "@/components/GamerAvatarUploader.vue";

export default defineComponent({
  name: 'GamerPrepare',

  components: { GamerAvatarUploader,  GamerHeader },

  data() {
    return {
      gamer: {
        playerName: '',
        // todo: avatar
      }
    }
  },

  methods: {
    async getGameStatus() {
      let success = false;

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
          game.poemLinePosition !== 0
          || gamers.length !== 1
          || game.isFinished
        ) {
          this.$router.push({ name: 'GamerPage' });
          return;
        }

        this.gamer = gamers[0];
        success = true;
      }
      catch (e) {
        const { data } = e.response;

        if (data.message === 'game not active') {
          this.$router.push({ name: 'GamerPage' });
        }
        else {
          console.error(e.message);
          this.$error('Ошибка при получении статуса игры');
        }
      }

      return success;
    },

    async pingGameStatus() {
      try {
        const success = await this.getGameStatus();

        if (success) {
          setTimeout(this.pingGameStatus, 1000)
        }
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при пинге статуса игры');
      }
    }
  },

  async created() {
    await this.pingGameStatus();
  },
})

</script>
