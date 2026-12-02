<template>
  <div
    class="row window-height justify-center"
  >
    <!-- Выбор за кого играть -->
    <q-form
      class="q-gutter-md window-width content-center"
      @submit="connect"
    >
      <q-select
        v-model="selectedGamerId"
        label="Выберите себя"
        label-color="white"
        :options="gamers"
        option-value="gamerId"
        option-label="playerName"
        class="q-mr-md"
        filled
        emit-value
        map-options
      />

      <q-btn
        label="Подключиться"
        color="positive"
        type="submit"
      />
    </q-form>
  </div>
</template>

<script>
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'GamerChoose',
  data() {
    return {
      selectedGamerId: null,
    }
  },
  props: {
    gamers: {
      type: Array,
      default: [],
    },
  },
  methods: {
    async connect() {
      if (!this.selectedGamerId) {
        this.$warning('Выберите себя в выпадающем списке');
        return;
      }

      try {
        await this.$api.post('/gamers/connect', {
          gamerId: this.selectedGamerId,
        });

        this.$emit('reload-status')
      }
      catch (e) {
        console.error(e.message);
        this.$error('Ошибка при подключении');
      }
    }
  },

  emits: ['reload-status']
})
</script>
