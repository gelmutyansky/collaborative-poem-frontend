<template>
  <q-page>
    <template
      v-if="hasActiveGame"
      class="flex"
    >
      <GamerChoose
        v-if="gamers.length > 1"
        :gamers="gamers"
        @reload-status="getGameStatus"
      />

      <template
        v-else-if="gamers.length === 0"
      >
        <!-- todo: Возможность выйти по большой кнопке -->
      </template>

      <template
        v-else
      >
        <!-- todo: хэдер + выйти -->

        <template
          v-if="game.isFinished"
        >
          <!-- todo: Экран чтения поэмы -->
        </template>

        <template
          v-else-if="game.poemLinePosition === 0"
        >
          <!-- todo: Ожидайте начала игры; Загрузить аватарку? -->
        </template>

        <GamerProgress
          :poem-line-position="game.poemLinePosition"
          :reload-status="getGameStatus"
        />
      </template>

    </template>
  </q-page>
</template>

<script>
import { defineComponent } from 'vue';
import GamerChoose from "@/components/GamerChoose.vue";
import GamerProgress from "@/components/GamerProgress.vue";

export default defineComponent({
  name: 'PlayerPage',
  components: { GamerProgress, GamerChoose },

  data() {
    return {
      game:            {
        gameId:           0,
        gameName:         '',
        isFinished:       false,
        poemLinePosition: 0,
      },
      gamers:          [
        // {
        //   gamerId: 0,
        //   playerName: '',
        //   isPoemLineSubmitted: false,
        //   isPoemReadable: false,
        // }
      ],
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

        this.game = game;
        this.gamers = gamers;

        success = true;
      }
      catch (e) {
        const { data } = e.response;

        if (data.message === 'game not active') {
          // Игра не активна
          success = true;
        }
        else {
          console.error(e.message);
          this.$error('Ошибка при получении статуса игры');
        }
      }

      return success;
    },
  },

  created() {
    this.getGameStatus();
  },

  computed: {
    hasActiveGame() {
      return Boolean(this.game.gameId);
    },

    // gamer() {
    //   if (this.gamers.length === 1) {
    //     const {
    //       playerName,
    //       isPoemReadable,
    //       isPoemLineSubmitted,
    //     } = this.gamers[0];
    //
    //     return {
    //       playerName,
    //       isPoemReadable,
    //       isPoemLineSubmitted,
    //     }
    //   }
    //   else {
    //     return {};
    //   }
    // }

    // gamerMode() {
    //
    //   // let choosingHimself = false;
    //   // let notPlaying = false;
    //
    //   if (this.gamers.length > 1) {
    //     // choosingHimself = true;
    //   }
    //   else if (this.gamers.length === 1) {
    //
    //   }
    //   else {
    //     // notPlaying = true;
    //   }
    //
    //   // return {
    //   //   choosingHimself,
    //   //   notPlaying,
    //   // }
    // },
  },
})
</script>
