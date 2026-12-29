import type { Database } from '@e-antsena/shared'
import { supabase } from '../lib/supabase'

type ReportStatus = Database['public']['Enums']['statut_signalement']
type ListingStatus = Database['public']['Enums']['statut_annonce']

export interface ReportFilters {
  page: number
  status: ReportStatus | 'all'
}

export interface ReportListItem {
  id: number
  listingId: string
  listingTitle: string
  listingStatus: ListingStatus
  productName: string
  price: number
  unit: string
  reason: string
  status: ReportStatus
  createdAt: string
  reporterName: string
}

export interface PaginatedReports {
  items: ReportListItem[]
  total: number
}

const PAGE_SIZE = 20

export async function listerSignalements(filters: ReportFilters): Promise<PaginatedReports> {
  const from = (filters.page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let request = supabase
    .from('reports')
    .select(
      'id,listing_id,user_id,motif,statut,created_at,listings!inner(id,titre,statut,prix,unite,products(nom)),profiles(nom)',
      { count: 'exact' },
    )
    .order('statut', { ascending: true })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (filters.status !== 'all') request = request.eq('statut', filters.status)

  const { data, error, count } = await request
  if (error) throw new Error(`Impossible de charger les signalements : ${error.message}`)

  return {
    total: count ?? 0,
    items: data.map((report) => ({
      id: report.id,
      listingId: report.listing_id,
      listingTitle: report.listings.titre,
      listingStatus: report.listings.statut,
      productName: report.listings.products?.nom ?? 'Produit inconnu',
      price: report.listings.prix,
      unit: report.listings.unite,
      reason: report.motif,
      status: report.statut,
      createdAt: report.created_at,
      reporterName: report.profiles?.nom || 'Utilisateur',
    })),
  }
}

export async function changerStatutSignalement(id: number, status: Exclude<ReportStatus, 'ouvert'>) {
  const { data, error } = await supabase
    .from('reports')
    .update({ statut: status })
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) throw new Error(`Impossible de mettre à jour le signalement : ${error.message}`)
  if (!data) {
    throw new Error('Le signalement est introuvable ou vous n’avez pas les droits nécessaires.')
  }
}
