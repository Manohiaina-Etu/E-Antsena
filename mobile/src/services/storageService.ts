import { supabase } from '../lib/supabase'

const BUCKET_PHOTOS = 'photos'
const LARGEUR_MAX = 1280
const QUALITE_JPEG = 0.8

async function imageEnJpeg(file: File): Promise<Blob> {
  let bitmap: ImageBitmap | undefined
  let imageUrl: string | undefined
  let image: HTMLImageElement | undefined

  try {
    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file)
    } else {
      imageUrl = URL.createObjectURL(file)
      image = new Image()
      image.src = imageUrl
      await image.decode()
    }

    const source = bitmap ?? image
    if (!source) throw new Error('Photo illisible.')
    const sourceWidth = bitmap?.width ?? image?.naturalWidth ?? 0
    const sourceHeight = bitmap?.height ?? image?.naturalHeight ?? 0
    if (!sourceWidth || !sourceHeight) throw new Error('Photo illisible.')

    const scale = Math.min(1, LARGEUR_MAX / sourceWidth)
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(sourceWidth * scale))
    canvas.height = Math.max(1, Math.round(sourceHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Compression photo impossible.')
    context.drawImage(source, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALITE_JPEG))
    if (!blob) throw new Error('Compression photo impossible.')
    return blob
  } finally {
    bitmap?.close()
    if (imageUrl) URL.revokeObjectURL(imageUrl)
  }
}

export const storageService = {
  async envoyerPhotosAnnonce(listingId: string, userId: string, photos: File[]): Promise<void> {
    const dossier = `${userId}/${listingId}`
    const { data: references, error: lectureError } = await supabase
      .from('listing_photos')
      .select('path')
      .eq('listing_id', listingId)
    if (lectureError) throw new Error(lectureError.message)

    const referencesExistantes = new Set((references ?? []).map(({ path }) => path))
    for (const [index, photo] of photos.entries()) {
      if (!photo.type.startsWith('image/')) throw new Error('Un fichier sélectionné n’est pas une image.')

      const nomFichier = `${String(index + 1).padStart(2, '0')}.jpg`
      const chemin = `${dossier}/${nomFichier}`
      if (referencesExistantes.has(chemin)) continue

      const { data: fichiers, error: listeError } = await supabase.storage
        .from(BUCKET_PHOTOS)
        .list(dossier, { search: nomFichier, limit: 100 })
      if (listeError) throw new Error(listeError.message)
      const fichierDejaEnvoye = (fichiers ?? []).some(({ name }) => name === nomFichier)

      if (!fichierDejaEnvoye) {
        const jpeg = await imageEnJpeg(photo)
        const { error: uploadError } = await supabase.storage.from(BUCKET_PHOTOS).upload(chemin, jpeg, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
        })
        if (uploadError) throw new Error(uploadError.message)
      }

      const { error: insertionError } = await supabase.from('listing_photos').insert({
        listing_id: listingId,
        path: chemin,
        ordre: index,
      })
      if (insertionError) throw new Error(insertionError.message)
      referencesExistantes.add(chemin)
    }
  },
}
