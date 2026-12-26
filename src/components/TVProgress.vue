<template>
  <div
    class="flex row full-width content-center justify-around q-gutter-md"
  >
    <div
      v-for="gamer in gamers"
    >
      <q-chip
        v-bind="getChipProps(gamer)"
        size="32px"
        :ripple="false"
      >
        <GamerAvatar
          v-bind="gamer"
        />
        {{ gamer.playerName }}
      </q-chip>
    </div>
  </div>


  <!-- todo: 2. во время игры: пинг статуса, переход на след раунд; показ завершенности поэмы; показ на какой линии поэмы -->
</template>

<script>
import { defineComponent } from "vue";
import GamerAvatar from "@/components/GamerAvatar.vue";

export default defineComponent({
  name:       'TVProgress',
  components: { GamerAvatar },
  props:      {
    gamers:    {
      type: Array,
      default() {
        return [
          // {
          //   gamerId: 0,
          //   playerId: 0,
          //   playerName: '',
          //   isPoemLineSubmitted: false,
          // }
        ];
      },
    },
    gameState: {
      type: Object,
      default() {
        return {
          isActive:     false,
          isInProgress: false,
          isFinished:   false,
        }
      }
    }
  },
  methods:    {
    getChipProps(gamer) {
      let iconRight;
      let color;
      let textColor;

      if (!this.gameState.isInProgress) {
        // ничего не добавляем
      }
      else if (gamer.isPoemLineFinishSubmitted) {
        iconRight = 'done_all';
        color = 'positive';
        textColor = 'black';
      }
      else if (gamer.isPoemLineStartSubmitted) {
        iconRight = 'check';
        color = 'primary';
      }
      else {
        iconRight = 'pending';
      }

      return {
        iconRight,
        color,
        textColor,
      }
    }
  }
})
</script>

<style>
.q-chip {
  border-radius: 32px;
}

.q-chip .q-avatar {
  border-radius: 32px;
}
</style>
