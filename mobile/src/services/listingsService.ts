import { supabase } from '../lib/supabase'

export type CreerAnnonce = {
  sellerId: string
  productId: number
  communeId: number
  titre: string
  description: string
  prix: number
  quantite: number
  unite: string
  dateDisponibilite: string
  dureeJours: 7 | 14 | 30
}

export const listingsService = {
  async creer(donnees: CreerAnnonce): Promise<string> {
    const expiration = new Date()
    expiration.setDate(expiration.getDate() + donnees.dureeJours)

    const { data, error } = await supabase
      .from('listings')
      .insert({
        seller_id: donnees.sellerId,
        product_id: donnees.productId,
        commune_id: donnees.communeId,
        titre: donnees.titre.trim(),
        description: donnees.description.trim() || null,
        prix: donnees.prix,
        quantite: donnees.quantite,
        unite: donnees.unite.trim(),
        date_disponibilite: donnees.dateDisponibilite,
        expires_at: expiration.toISOString(),
      })
      .select('id')
      .single()

    if (error) throw new Error(error.message)
    return data.id
  },
}
