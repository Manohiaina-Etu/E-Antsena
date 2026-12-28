import { supabase } from '../lib/supabase'

export type Profil = {
  nom: string
  commune_id: number | null
  verifie: boolean
}

export type ContactProfil = {
  telephone: string
  visible: boolean
}

export type RoleProfil = 'producteur' | 'commercant'

export type DonneesProfil = {
  profil: Profil
  contact: ContactProfil | null
  roles: RoleProfil[]
}

export type MiseAJourProfil = {
  userId: string
  nom: string
  communeId: number | null
  telephone: string
  telephoneVisible: boolean
  producteur: boolean
  commercant: boolean
}

export const profileService = {
  async charger(userId: string): Promise<DonneesProfil> {
    const [profilResultat, contactResultat, rolesResultat] = await Promise.all([
      supabase
        .from('profiles')
        .select('nom, commune_id, verifie')
        .eq('id', userId)
        .single(),
      supabase
        .from('profile_contacts')
        .select('telephone, visible')
        .eq('user_id', userId)
        .maybeSingle(),
      supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId),
    ])

    if (profilResultat.error) throw new Error(profilResultat.error.message)
    if (contactResultat.error) throw new Error(contactResultat.error.message)
    if (rolesResultat.error) throw new Error(rolesResultat.error.message)

    return {
      profil: profilResultat.data,
      contact: contactResultat.data,
      roles: (rolesResultat.data ?? [])
        .map(({ role }) => role)
        .filter((role): role is RoleProfil => role === 'producteur' || role === 'commercant'),
    }
  },

  async enregistrer(donnees: MiseAJourProfil): Promise<void> {
    const { error: profilError } = await supabase
      .from('profiles')
      .update({ nom: donnees.nom.trim(), commune_id: donnees.communeId })
      .eq('id', donnees.userId)
    if (profilError) throw new Error(profilError.message)

    const telephone = donnees.telephone.trim()
    if (telephone) {
      const { error: contactError } = await supabase.from('profile_contacts').upsert(
        {
          user_id: donnees.userId,
          telephone,
          visible: donnees.telephoneVisible,
        },
        { onConflict: 'user_id' },
      )
      if (contactError) throw new Error(contactError.message)
    } else {
      const { error: contactError } = await supabase
        .from('profile_contacts')
        .delete()
        .eq('user_id', donnees.userId)
      if (contactError) throw new Error(contactError.message)
    }

    const rolesSouhaites: RoleProfil[] = [
      ...(donnees.producteur ? ['producteur' as const] : []),
      ...(donnees.commercant ? ['commercant' as const] : []),
    ]
    const { data: rolesActuels, error: lectureError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', donnees.userId)
    if (lectureError) throw new Error(lectureError.message)

    const actuels = new Set((rolesActuels ?? []).map(({ role }) => role))
    const aAjouter = rolesSouhaites.filter((role) => !actuels.has(role))
    const aRetirer = (['producteur', 'commercant'] as const).filter(
      (role) => !rolesSouhaites.includes(role) && actuels.has(role),
    )

    if (aAjouter.length) {
      const { error } = await supabase
        .from('user_roles')
        .insert(aAjouter.map((role) => ({ user_id: donnees.userId, role })))
      if (error) throw new Error(error.message)
    }

    for (const role of aRetirer) {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', donnees.userId)
        .eq('role', role)
      if (error) throw new Error(error.message)
    }
  },
}
