<template>
  <q-chat-message
    v-for="message in messages"
    v-bind="message"
    size="10"
    text-color="white"
    :key="message?.id"
    :name="message.playerName"
    :bgColor="message.sent ? 'blue-10' : 'dark'"
    @click="$emit('click')"
  >
    <template #avatar>
      <GamerAvatar
        v-bind="message"
        is-dialog
      />
    </template>
  </q-chat-message>
</template>

<script>
import { defineComponent } from 'vue'
import GamerAvatar from "@/components/GamerAvatar.vue";

export default defineComponent({
  name:       'GamerChatMessage',
  components: { GamerAvatar },

  props: {
    messages: {
      type:    Array,
      default: () => [],
    },
  },

  emits: [ 'click' ]
})

</script>
