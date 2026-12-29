import type { Database } from '@e-antsena/shared'
import { supabase } from '../lib/supabase'

type ListingStatus = Database['public']['Enums']['statut_annonce']
type ReportStatus = Database['public']['Enums']['statut_signalement']

export interface ListingFilters {
  page: number
  status: ListingStatus | 'all'
  expiration: 'all' | 'active' | 'expired'
  productId: number | null
  regionId: number | null
  search: string
}

export interface ListingListItem {
  id: string
  title: string
  price: number
  quantity: number
  unit: string
  status: ListingStatus
  createdAt: string
  expiresAt: string
  productId: number
  productName: string
  sellerId: string
  sellerName: string
  communeId: number
  communeName: string
  regionName: string
  photoUrl: string | null
  reportCount: number
}

export interface ListingReport {
  id: number
  reason: string
  status: ReportStatus
  createdAt: string
  reporterName: string
}

export interface ListingDetails extends ListingListItem {
  description: string | null
  availableFrom: string
  sellerVerified: boolean
  sellerPhone: string | null
  photos: string[]
  reports: ListingReport[]
}

export interface ListingFiltersOptions {
  products: Array<{ id: number; name: string }>
  regions: Array<{ id: number; name: string }>
}

export interface PaginatedListings {
  items: ListingListItem[]
  total: number
}

const PAGE_SIZE = 20
const LISTING_SELECT =
  'id,titre,prix,quantite,unite,statut,created_at,expires_at,product_id,commune_id,seller_id,products(nom),communes!inner(nom,region_id,regions(nom)),profiles(nom,verifie),listing_photos(path,ordre)'

function messageErreur(action: string, message: string) {
  return new Error(`${action} : ${message}`)
}

export async function listerOptionsAnnonces(): Promise<ListingFiltersOptions> {
  const [productsResult, regionsResult] = await Promise.all([
    supabase.from('products').select('id,nom').order('nom'),
    supabase.from('regions').select('id,nom').order('nom'),
  ])

  if (productsResult.error) {
    throw messageErreur('Impossible de charger les produits', productsResult.error.message)
  }
  if (regionsResult.error) {
    throw messageErreur('Impossible de charger les régions', regionsResult.error.message)
  }

  return {
    products: productsResult.data.map(({ id, nom }) => ({ id, name: nom })),
    regions: regionsResult.data.map(({ id, nom }) => ({ id, name: nom })),
  }
}

export async function listerAnnonces(filters: ListingFilters): Promise<PaginatedListings> {
  const from = (filters.page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1
  const now = new Date().toISOString()

  let request = supabase
    .from('listings')
    .select(LISTING_SELECT, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (filters.status !== 'all') request = request.eq('statut', filters.status)
  if (filters.expiration === 'active') request = request.gt('expires_at', now)
  if (filters.expiration === 'expired') request = request.lte('expires_at', now)
  if (filters.productId !== null) request = request.eq('product_id', filters.productId)
  if (filters.regionId !== null) request = request.eq('communes.region_id', filters.regionId)
  if (filters.search.trim()) request = request.ilike('titre', `%${filters.search.trim()}%`)

  const { data, error, count } = await request
  if (error) throw messageErreur('Impossible de charger les annonces', error.message)

  const listingIds = data.map((listing) => listing.id)
  const reportCounts = new Map<string, number>()
  if (listingIds.length > 0) {
    const { data: reports, error: reportsError } = await supabase
      .from('reports')
      .select('listing_id')
      .in('listing_id', listingIds)

    if (reportsError) {
      throw messageErreur('Impossible de charger le nombre de signalements', reportsError.message)
    }

    for (const report of reports) {
      reportCounts.set(report.listing_id, (reportCounts.get(report.listing_id) ?? 0) + 1)
    }
  }

  return {
    total: count ?? 0,
    items: data.map((listing) => {
      const primaryPhoto = [...listing.listing_photos].sort((a, b) => a.ordre - b.ordre)[0]
      return {
        id: listing.id,
        title: listing.titre,
        price: listing.prix,
        quantity: listing.quantite,
        unit: listing.unite,
        status: listing.statut,
        createdAt: listing.created_at,
        expiresAt: listing.expires_at,
        productId: listing.product_id,
        productName: listing.products?.nom ?? 'Produit inconnu',
        sellerId: listing.seller_id,
        sellerName: listing.profiles?.nom || 'Vendeur sans nom',
        communeId: listing.commune_id,
        communeName: listing.communes.nom,
        regionName: listing.communes.regions?.nom ?? 'Région inconnue',
        photoUrl: primaryPhoto
          ? supabase.storage.from('photos').getPublicUrl(primaryPhoto.path).data.publicUrl
          : null,
        reportCount: reportCounts.get(listing.id) ?? 0,
      }
    }),
  }
}

export async function obtenirAnnonce(id: string): Promise<ListingDetails | null> {
  const { data: listing, error } = await supabase
    .from('listings')
    .select(
      'id,titre,description,prix,quantite,unite,statut,created_at,expires_at,date_disponibilite,product_id,commune_id,seller_id,products(nom),communes!inner(nom,region_id,regions(nom)),profiles(nom,verifie),listing_photos(path,ordre)',
    )
    .eq('id', id)
    .maybeSingle()

  if (error) throw messageErreur('Impossible de charger le détail de l’annonce', error.message)
  if (!listing) return null

  const [contactResult, reportsResult] = await Promise.all([
    supabase
      .from('profile_contacts')
      .select('telephone')
      .eq('user_id', listing.seller_id)
      .maybeSingle(),
    supabase
      .from('reports')
      .select('id,motif,statut,created_at,user_id,profiles(nom)')
      .eq('listing_id', id)
      .order('created_at', { ascending: false }),
  ])

  if (contactResult.error) {
    throw messageErreur('Impossible de charger les coordonnées du vendeur', contactResult.error.message)
  }
  if (reportsResult.error) {
    throw messageErreur('Impossible de charger l’historique des signalements', reportsResult.error.message)
  }

  const photos = [...listing.listing_photos]
    .sort((a, b) => a.ordre - b.ordre)
    .map((photo) => supabase.storage.from('photos').getPublicUrl(photo.path).data.publicUrl)

  return {
    id: listing.id,
    title: listing.titre,
    description: listing.description,
    price: listing.prix,
    quantity: listing.quantite,
    unit: listing.unite,
    status: listing.statut,
    createdAt: listing.created_at,
    expiresAt: listing.expires_at,
    productId: listing.product_id,
    productName: listing.products?.nom ?? 'Produit inconnu',
    sellerId: listing.seller_id,
    sellerName: listing.profiles?.nom || 'Vendeur sans nom',
    sellerVerified: listing.profiles?.verifie ?? false,
    sellerPhone: contactResult.data?.telephone ?? null,
    communeId: listing.commune_id,
    communeName: listing.communes.nom,
    regionName: listing.communes.regions?.nom ?? 'Région inconnue',
    photoUrl: photos[0] ?? null,
    photos,
    reports: reportsResult.data.map((report) => ({
      id: report.id,
      reason: report.motif,
      status: report.statut,
      createdAt: report.created_at,
      reporterName: report.profiles?.nom || 'Utilisateur',
    })),
    reportCount: reportsResult.data.length,
    availableFrom: listing.date_disponibilite,
  }
}

async function changerStatutAnnonce(id: string, status: ListingStatus, action: string) {
  const { data, error } = await supabase
    .from('listings')
    .update({ statut: status })
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) throw messageErreur(action, error.message)
  if (!data) throw new Error(`${action} : l’annonce est introuvable ou vous n’avez pas les droits nécessaires.`)
}

export function retirerAnnonce(id: string) {
  return changerStatutAnnonce(id, 'retiree', 'Impossible de retirer l’annonce')
}

export async function reactiverAnnonce(id: string, prolongerExpiration: boolean) {
  const { data: listing, error: listingError } = await supabase
    .from('listings')
    .select('statut,expires_at')
    .eq('id', id)
    .maybeSingle()

  if (listingError) {
    throw messageErreur('Impossible de vérifier l’expiration de l’annonce', listingError.message)
  }
  if (!listing) throw new Error('L’annonce est introuvable ou vous n’avez pas les droits nécessaires.')
  if (listing.statut !== 'retiree') throw new Error('Seule une annonce retirée peut être réactivée.')

  const estExpiree = new Date(listing.expires_at).getTime() <= Date.now()
  if (estExpiree && !prolongerExpiration) {
    throw new Error('Cette annonce a expiré. Actualisez la page pour confirmer sa prolongation de 14 jours.')
  }

  const expirationProlongee = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
  const miseAJour = estExpiree
    ? { statut: 'active' as const, expires_at: expirationProlongee }
    : { statut: 'active' as const }
  const { data, error } = await supabase
    .from('listings')
    .update(miseAJour)
    .eq('id', id)
    .eq('statut', 'retiree')
    .eq('expires_at', listing.expires_at)
    .select('id')
    .maybeSingle()

  if (error) throw messageErreur('Impossible de réactiver l’annonce', error.message)
  if (!data) {
    throw new Error('L’annonce a changé depuis son chargement. Actualisez la page et réessayez.')
  }
}
