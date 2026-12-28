import { supabase } from '../lib/supabase'

export type Region = { id: number; nom: string }
export type Commune = { id: number; nom: string; region_id: number }
export type Categorie = { id: number; nom: string }
export type Produit = { id: number; nom: string; categorie_id: number; unite_defaut: string }

async function charger<T>(requete: PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const { data, error } = await requete
  if (error) throw new Error(error.message)
  return data ?? []
}

export const referentielService = {
  regions(): Promise<Region[]> {
    return charger(supabase.from('regions').select('id, nom').order('nom'))
  },

  communes(regionId?: number): Promise<Commune[]> {
    let requete = supabase.from('communes').select('id, nom, region_id').order('nom')
    if (regionId !== undefined) requete = requete.eq('region_id', regionId)
    return charger(requete)
  },

  async commune(id: number): Promise<Commune | null> {
    const { data, error } = await supabase
      .from('communes')
      .select('id, nom, region_id')
      .eq('id', id)
      .maybeSingle()
    if (error) throw new Error(error.message)
    return data
  },

  categories(): Promise<Categorie[]> {
    return charger(supabase.from('categories').select('id, nom').order('nom'))
  },

  produits(categorieId?: number): Promise<Produit[]> {
    let requete = supabase.from('products').select('id, nom, categorie_id, unite_defaut').order('nom')
    if (categorieId !== undefined) requete = requete.eq('categorie_id', categorieId)
    return charger(requete)
  },
}
