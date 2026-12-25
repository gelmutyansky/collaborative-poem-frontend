<template>
  <q-header>
    <q-toolbar>
      <q-toolbar-title>
        <!-- todo: аватарка? -->
        {{ playerName }}
      </q-toolbar-title>
      <q-space/>
      <q-btn
        icon="logout"
        flat
        dense
        @click="disconnect"
      />
    </q-toolbar>
  </q-header>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: 'GamerHeader',

  props: {
    playerName: {
      type:    String,
      default: ''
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

  emits: [ 'disconnected' ],
})

</script>
