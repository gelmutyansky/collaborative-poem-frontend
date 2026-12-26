<template>
  <q-chat-message
    v-bind="message"
    size="10"
    text-color="white"
    :name="message.playerName"
    :bgColor="message.sent ? 'blue-10' : 'dark'"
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
    message: {
      type:     Object,
      default:  () => {
        return {
          id:         '',
          sent:       false,
          playerName: '',
        }
      },
      required: true,
    },
  }
})

</script>
