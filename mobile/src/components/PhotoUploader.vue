<script setup lang="ts">
import { computed, onBeforeUnmount } from 'vue'
import { IonButton, IonIcon } from '@ionic/vue'
import { cameraOutline, closeCircle } from 'ionicons/icons'

const photos = defineModel<File[]>({ required: true })
const apercus = new Map<File, string>()
const photosAvecApercu = computed(() =>
  photos.value.map((file) => {
    let url = apercus.get(file)
    if (!url) {
      url = URL.createObjectURL(file)
      apercus.set(file, url)
    }
    return { file, url }
  }),
)

function selectionner(event: Event): void {
  const input = event.target as HTMLInputElement
  const selection = Array.from(input.files ?? []).filter((file) => file.type.startsWith('image/'))
  const restant = Math.max(0, 5 - photos.value.length)
  const ajouts = selection.slice(0, restant)
  photos.value = [...photos.value, ...ajouts]
  input.value = ''
}

function retirer(file: File): void {
  const url = apercus.get(file)
  if (url) URL.revokeObjectURL(url)
  apercus.delete(file)
  photos.value = photos.value.filter((photo) => photo !== file)
}

onBeforeUnmount(() => {
  for (const url of apercus.values()) URL.revokeObjectURL(url)
  apercus.clear()
})
</script>

<template>
  <section class="uploader" aria-label="Photos de l’annonce">
    <div class="uploader-heading">
      <div>
        <h2>Photos</h2>
        <p>Ajoute de 1 à 5 photos. Elles seront réduites avant l’envoi.</p>
      </div>
      <label class="add-photo" :class="{ disabled: photos.length >= 5 }">
        <input
          type="file"
          accept="image/*"
          capture="environment"
          :disabled="photos.length >= 5"
          @change="selectionner"
        />
        <ion-icon :icon="cameraOutline" aria-hidden="true" />
        <span>Ajouter</span>
      </label>
    </div>

    <p class="count">{{ photos.length }} / 5 photos</p>
    <div v-if="photosAvecApercu.length" class="photo-grid">
      <figure v-for="photo in photosAvecApercu" :key="photo.url">
        <img :src="photo.url" :alt="`Aperçu de ${photo.file.name}`" />
        <figcaption>{{ photo.file.name }}</figcaption>
        <ion-button
          class="remove"
          fill="clear"
          size="small"
          :aria-label="`Retirer ${photo.file.name}`"
          @click="retirer(photo.file)"
        >
          <ion-icon :icon="closeCircle" slot="icon-only" />
        </ion-button>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.uploader {
  padding: 0.5rem 0;
}

.uploader-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

h2 {
  margin: 0;
  font-size: 1.05rem;
}

.uploader-heading p,
.count {
  margin: 0.35rem 0;
  color: var(--ion-color-medium-shade);
  font-size: 0.85rem;
}

.add-photo {
  display: inline-flex;
  min-height: 2.5rem;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--ion-color-primary);
  border-radius: 0.5rem;
  color: var(--ion-color-primary-shade);
  font-weight: 600;
  cursor: pointer;
}

.add-photo input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

.add-photo.disabled {
  opacity: 0.5;
  cursor: default;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(6rem, 1fr));
  gap: 0.65rem;
  margin-top: 0.65rem;
}

figure {
  position: relative;
  min-width: 0;
  margin: 0;
}

img {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 0.5rem;
  object-fit: cover;
  background: var(--ion-color-light);
}

figcaption {
  overflow: hidden;
  margin-top: 0.2rem;
  color: var(--ion-color-medium-shade);
  font-size: 0.7rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remove {
  position: absolute;
  top: 0.1rem;
  right: 0.1rem;
  --color: #ffffff;
  --background: rgba(0, 0, 0, 0.55);
  --border-radius: 50%;
  margin: 0;
}
</style>
