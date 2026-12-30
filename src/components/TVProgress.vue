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
        @click="clickChip(gamer)"
      >
        <GamerAvatar
          v-bind="gamer"
        />
        {{ gamer.playerName }}
      </q-chip>
    </div>
  </div>

  <TVDialogMessages
    ref="dialogMessages"
  />
</template>

<script>
import { defineComponent } from "vue";
import GamerAvatar from "@/components/GamerAvatar.vue";
import TVDialogMessages from "@/components/TVDialogMessages.vue";

export default defineComponent({
  name:       'TVProgress',
  components: { TVDialogMessages, GamerAvatar },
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
      let ripple;

      if (this.gameState.isInProgress) {
        ripple = false;

        if (gamer.isPoemLineFinishSubmitted) {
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
      }
      else if (this.gameState.isFinished) {
        ripple = true;
      }

      return {
        iconRight,
        color,
        textColor,
        ripple,
      }
    },

    clickChip(gamer) {
      if (this.gameState.isFinished) {
        this.$refs.dialogMessages.openDialog(gamer)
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
