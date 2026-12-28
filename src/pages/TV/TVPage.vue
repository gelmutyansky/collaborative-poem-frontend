<template>
  <q-page
    v-if="isGameLoaded"
    class="flex"
  >
    <TVInactive
      v-if="!gameState.isActive"
      @reload-status="getGameStatus"
    />

    <TVProgress
      v-else
      :gamers="gamers"
      :game-state="gameState"
      @reload-status="getGameStatus"
    />
  </q-page>
</template>

<script>
import { defineComponent } from 'vue';
import TVInactive from "@/components/TVInactive.vue";
import TVProgress from "@/components/TVProgress.vue";

export default defineComponent({
  name:       'TVPage',
  components: { TVProgress, TVInactive },
  props:      {
    game:         {
      type: Object,
      default() {
        return {
          gameId:           0,
          gameName:         '',
          isFinished:       false,
          poemLinePosition: 0,
        };
      },
    },
    gamers:       {
      type: Array,
      default() {
        return [];
      }
    },
    isGameLoaded: {
      type:    Boolean,
      default: false,
    },
    gameState:    {
      type: Object,
      default() {
        return {
          isActive:     false,
          isInProgress: false,
          isFinished:   false,
        };
      }
    }
  },
  methods: {
    getGameStatus() {
      this.$emit('get-game-status');
    }
  },

  emits: ['get-game-status']
})

</script>
>
