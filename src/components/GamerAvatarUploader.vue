<template>
  <div class="example-avatar">
    <div
      class="avatar-upload flex column justify-center"
      v-show="!edit"
    >
      <div
        class="q-px-md"
      >
        <label
          for="avatar"
        >
          <q-chat-message
            text-color="white"
            size="10"
            bg-color="blue-10"
            :text="['Пример первой строки', 'Пример второй строки']"
            :name="gamer.playerName"
          >
            <template #avatar>
              <q-avatar
                v-if="avatarUrl"
                class="q-message-avatar--received q-message-avatar--received"
              >
                <img
                  alt="Аватарка"
                  :src="avatarUrl"
                />
              </q-avatar>

              <q-avatar
                v-else-if="gamer.playerName"
                color="grey"
                text-color="white"
                class="q-message-avatar--received q-message-avatar--received"
              >
                {{ gamer.playerName[0] }}
              </q-avatar>
            </template>
          </q-chat-message>
        </label>
      </div>

      <div
        class="text-center"
      >
        <file-upload
          v-model="files"
          ref="upload"
          class="btn btn-primary"
          extensions="gif,jpg,jpeg,png,webp"
          accept="image/png,image/gif,image/jpeg,image/webp"
          name="avatar"
          post-action="/api/gamers/avatar/upload"
          capture="user"
          :drop="!edit"
          @input-filter="inputFilter"
          @input-file="inputFile"
        >
          Нажмите для загрузки аватарки
        </file-upload>
      </div>
    </div>

    <div
      class="avatar-edit"
      v-show="files.length && edit"
    >
      <div
        class="avatar-edit-image"
        v-if="files.length"
      >
        <img
          ref="editImage"
          :src="files[0].url"
        />
      </div>
      <div
        class="text-center p-4"
      >
        <button
          type="button"
          class="btn btn-secondary"
          @click.prevent="$refs.upload.clear"
        >
          Отменить
        </button>
        <button
          type="submit"
          class="btn btn-primary"
          @click.prevent="editSave"
        >
          Сохранить
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from "vue";
import FileUpload from 'vue-upload-component';
import Cropper from "cropperjs";

export default defineComponent({
  name: 'GamerAvatarUploader',

  components: {
    FileUpload,
  },

  data() {
    return {
      files:   [],
      edit:    false,
      cropper: false,
    }
  },

  props: {
    gamer: {
      type:    Object,
      default: () => {
        return {
          playerName: '',
          avatarUrl:  '',
        }
      }
    },
  },

  watch: {
    edit(value) {
      if (value) {
        this.$nextTick(function () {
          if (!this.$refs.editImage) {
            return
          }
          const cropper = new Cropper(this.$refs.editImage)
          const selection = cropper.getCropperSelection()
          const cropperImage = cropper.getCropperImage()

          cropperImage.rotatable = false;
          cropperImage.scalable = false;
          cropperImage.$center();

          if (selection) {
            selection.aspectRatio = 1
            selection.initialAspectRatio = 1
            const setSquareSelection = () => {
              const size = Math.min(selection.width, selection.height)
              if (size > 0) {
                selection.$change(
                  selection.x + (selection.width - size) / 2,
                  selection.y + (selection.height - size) / 2,
                  size,
                  size,
                  1,
                )
              }
            }
            selection.borderRadius = '50%';
            selection.initialCoverage = 0.9
            selection.zoomable = true;
            selection.zoomAroundCenter = true;
            cropperImage ? cropperImage.$ready(setSquareSelection) : setSquareSelection()
          }

          this.cropper = cropper
        })
      }
      else {
        this.destroyCropper()
      }
    },

  },

  beforeUnmount() {
    this.destroyCropper()
    this.files.forEach((file) => this.revokeObjectURL(file.url))
  },

  methods: {
    destroyCropper() {
      if (this.cropper) {
        this.cropper.destroy()
        this.cropper = false
      }
    },

    revokeObjectURL(url) {
      const URLApi = window.URL || window.webkitURL
      if (URLApi && typeof url === 'string' && url.startsWith('blob:')) {
        URLApi.revokeObjectURL(url)
      }
    },

    async editSave() {
      const oldFile = this.files[0]
      const selection = this.cropper && this.cropper.getCropperSelection()
      if (!oldFile || !selection) {
        return
      }

      try {
        const canvas = await selection.$toCanvas()
        const blob = await new Promise((resolve, reject) => {
          canvas.toBlob((result) => {
            result ? resolve(result) : reject(new Error('crop'))
          }, oldFile.type)
        })
        const file = new File([ blob ], oldFile.name, { type: blob.type || oldFile.type })

        const result = await this.$refs.upload.update(oldFile.id, {
          file,
          type:   file.type,
          size:   file.size,
          active: true,
        })

        console.log(JSON.stringify(result))

        this.edit = false
      }
      catch (error) {
        this.alert(error.message || 'crop')
      }
    },

    alert(message) {
      alert(message)
    },

    inputFile(newFile, oldFile, prevent) {
      if (newFile && !oldFile) {
        this.$nextTick(function () {
          this.edit = true
        })
      }
      if (!newFile && oldFile) {
        this.edit = false
      }
    },

    inputFilter(newFile, oldFile, prevent) {
      if (!newFile && oldFile) {
        this.revokeObjectURL(oldFile.url)
      }

      if (newFile && !oldFile) {
        if (!/\.(gif|jpg|jpeg|png|webp)$/i.test(newFile.name)) {
          this.alert('Your choice is not a picture')
          return prevent()
        }
      }

      if (newFile && (!oldFile || newFile.file !== oldFile.file)) {
        this.revokeObjectURL(oldFile && oldFile.url)
        newFile.url = ''
        const URLApi = window.URL || window.webkitURL
        if (URLApi && URLApi.createObjectURL) {
          newFile.url = URLApi.createObjectURL(newFile.file)
        }
      }
    }
  },

  computed: {
    avatarUrl() {
      let url = '';

      if (this.files.length > 0) {
        url = this.files[0].url;
      }
      else {
        url = this.gamer.avatarUrl;
      }

      return url;
    }
  }
})
</script>

<style>
.example-avatar .avatar-upload .rounded-circle {
  width: 200px;
  height: 200px;
}

.example-avatar .text-center .btn {
  margin: 0 .5rem

}

.example-avatar .avatar-edit-image {
  max-width: 100%;
  height: min(70vh, 40rem);
}

.example-avatar .avatar-edit-image img {
  max-width: 100%;
  max-height: 100%;
}

.example-avatar .avatar-edit-image cropper-canvas {
  height: 100%;
}

@media (max-height: 640px) {
  .example-avatar .avatar-edit-image {
    height: 55vh;
  }
}

.example-avatar .drop-active {
  top: 0;
  bottom: 0;
  right: 0;
  left: 0;
  position: fixed;
  z-index: 9999;
  opacity: .6;
  text-align: center;
  background: #000;
}

.example-avatar .drop-active h3 {
  margin: -.5em 0 0;
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  -webkit-transform: translateY(-50%);
  -ms-transform: translateY(-50%);
  transform: translateY(-50%);
  font-size: 40px;
  color: #fff;
  padding: 0;
}
</style>

<!-- За основу взято https://github.com/lian-yue/vue-upload-component/blob/master/docs/views/examples/Avatar.vue -->
