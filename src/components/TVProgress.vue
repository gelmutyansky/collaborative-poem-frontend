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
        <!--        <q-avatar-->
        <!--          v-if="gamer.avatar"-->
        <!--          color="primary"-->
        <!--          rounded-->
        <!--        >-->
        <!--          <img-->
        <!--            alt="Player avatar"-->
        <!--            :src="'/api/public/todo'"-->
        <!--          />-->
        <!--        </q-avatar>-->
        {{ gamer.playerName }}
      </q-chip>
    </div>
  </div>


  <!-- todo: 2. во время игры: пинг статуса, переход на след раунд; показ завершенности поэмы; показ на какой линии поэмы -->
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name:    'TVProgress',
  props:   {
    gamers: {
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
  },
  methods: {
    getChipProps(gamer) {
      let iconRight;
      let color;
      let textColor;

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
