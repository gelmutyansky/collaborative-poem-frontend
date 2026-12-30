<template>
  <q-header>
    <q-toolbar>
      <GamerAvatar
        :player-name="playerName"
        :avatar-url="avatarUrl"
      />

      <q-toolbar-title>
        {{ playerName }}
      </q-toolbar-title>

      <q-space/>

      <q-btn
        v-if="showDisconnect"
        icon="logout"
        flat
        dense
        @click="disconnect"
      />

      <q-btn
        v-if="showClose"
        icon="close"
        flat
        dense
        @click="this.$emit('close')"
      />
    </q-toolbar>
  </q-header>
</template>

<script>
import { defineComponent } from "vue";
import GamerAvatar from "@/components/GamerAvatar.vue";

export default defineComponent({
  name:       'GamerHeader',
  components: { GamerAvatar },

  props: {
    playerName:     {
      type:    String,
      default: ''
    },
    avatarUrl:      {
      type:    String,
      default: ''
    },
    showDisconnect: {
      type:    Boolean,
      default: false,
    },
    showClose:      {
      type:    Boolean,
      default: false,
    }
  },

  methods: {
    async disconnect() {
      try {
        await this.$api.post('/gamers/disconnect');
        this.$emit('disconnected');
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при выходе');
      }
    }
  },

  emits: [ 'disconnected', 'close' ],
})

</script>
