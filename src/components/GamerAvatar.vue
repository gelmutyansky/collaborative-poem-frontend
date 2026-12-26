<template>
  <q-avatar
    v-if="avatarUrl"
    :class="avatarClass"
  >
    <img
      alt="Аватарка игрока"
      :src="avatarUrl"
    />
  </q-avatar>

  <q-avatar
    v-else-if="avatarText || playerName"
    color="grey"
    text-color="white"
    :class="avatarClass"
  >
    {{ avatarText || playerName[0] }}
  </q-avatar>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: 'GamerAvatar',

  props: {
    playerName: {
      type:    String,
      default: ''
    },
    avatarText:  {
      type:    String,
      default: ''
    },
    avatarUrl:  {
      type:    String,
      default: ''
    },
    files:      {
      type:    Array,
      default: () => [],
    },
    isDialog:   {
      type:    Boolean,
      default: false,
    },
    sent:     {
      type:    Boolean,
      default: false,
    }
  },

  computed: {
    avatarClass() {
      let className = '';

      if (this.isDialog) {
        if (this.sent) {
          className = 'q-message-avatar--sent';
        }
        else {
          className = 'q-message-avatar--received';
        }
      }

      return className;
    }
  }
})

</script>
