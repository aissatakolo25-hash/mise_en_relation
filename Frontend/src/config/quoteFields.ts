export type FieldType = 'select' | 'text' | 'number' | 'checkbox';

export interface QuoteField {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  placeholder?: string;
  required?: boolean;
  unit?: string;
}

export interface DomainQuoteConfig {
  sectionTitle: string;
  sectionIcon: string; // emoji
  color: string;       // tailwind color prefix e.g. "blue"
  fields: QuoteField[];
}

const CONFIGS: Record<string, DomainQuoteConfig> = {
  // ── Plomberie ──────────────────────────────────────────────────────────────
  plombier: {
    sectionTitle: 'Détails de votre problème de plomberie',
    sectionIcon: '🔧',
    color: 'blue',
    fields: [
      {
        key: 'typeProbleme',
        label: 'Type de problème',
        type: 'select',
        required: true,
        options: ['Fuite d\'eau', 'Tuyau bouché', 'Toilettes bouchées / WC', 'Installation neuve', 'Chauffe-eau / Ballon', 'Robinet cassé', 'Autre'],
      },
      {
        key: 'localisation',
        label: 'Localisation',
        type: 'select',
        required: true,
        options: ['Cuisine', 'Salle de bain', 'WC / Toilettes', 'Extérieur', 'Cave / sous-sol', 'Plusieurs endroits'],
      },
      {
        key: 'urgence',
        label: 'Intervention urgente ?',
        type: 'select',
        options: ['Oui — dès que possible', 'Non — dans la semaine', 'Flexible'],
      },
      {
        key: 'eauCoupee',
        label: 'Accès à l\'eau coupé ?',
        type: 'select',
        options: ['Oui', 'Non', 'Je ne sais pas'],
      },
      {
        key: 'superficie',
        label: 'Superficie du logement',
        type: 'number',
        placeholder: 'Ex: 80',
        unit: 'm²',
      },
    ],
  },

  // ── Électricité ────────────────────────────────────────────────────────────
  electricien: {
    sectionTitle: 'Détails de votre installation électrique',
    sectionIcon: '⚡',
    color: 'yellow',
    fields: [
      {
        key: 'typeIntervention',
        label: 'Type d\'intervention',
        type: 'select',
        required: true,
        options: ['Panne électrique', 'Installation neuve', 'Mise aux normes', 'Disjoncteur qui saute', 'Prise / interrupteur', 'Tableau électrique', 'Câblage réseau', 'Autre'],
      },
      {
        key: 'localisation',
        label: 'Zone concernée',
        type: 'select',
        options: ['Toute la maison', 'Une seule pièce', 'Extérieur / jardin', 'Local commercial'],
      },
      {
        key: 'disjoncteur',
        label: 'Disjoncteur qui saute ?',
        type: 'select',
        options: ['Oui', 'Non'],
      },
      {
        key: 'typeLogement',
        label: 'Type de bien',
        type: 'select',
        options: ['Appartement', 'Maison individuelle', 'Villa', 'Commerce / bureau', 'Chantier'],
      },
      {
        key: 'urgence',
        label: 'Urgence',
        type: 'select',
        options: ['Oui — sans courant actuellement', 'Non — programmé', 'Flexible'],
      },
    ],
  },

  // ── Peinture ───────────────────────────────────────────────────────────────
  peintre: {
    sectionTitle: 'Détails de votre chantier peinture',
    sectionIcon: '🎨',
    color: 'pink',
    fields: [
      {
        key: 'typeSurface',
        label: 'Type de surface',
        type: 'select',
        required: true,
        options: ['Mur intérieur', 'Façade extérieure', 'Plafond', 'Portail / clôture / barrière', 'Meuble / boiserie'],
      },
      {
        key: 'nombrePieces',
        label: 'Nombre de pièces',
        type: 'number',
        placeholder: 'Ex: 3',
      },
      {
        key: 'superficie',
        label: 'Surface approximative',
        type: 'number',
        placeholder: 'Ex: 60',
        unit: 'm²',
      },
      {
        key: 'peintureFournie',
        label: 'Peinture fournie par le client ?',
        type: 'select',
        options: ['Oui', 'Non — à inclure dans le devis', 'À définir ensemble'],
      },
      {
        key: 'couleur',
        label: 'Couleur souhaitée',
        type: 'text',
        placeholder: 'Ex: blanc cassé, beige, à voir ensemble…',
      },
    ],
  },

  // ── Menuiserie ─────────────────────────────────────────────────────────────
  menuisier: {
    sectionTitle: 'Détails de votre travail de menuiserie',
    sectionIcon: '🪵',
    color: 'amber',
    fields: [
      {
        key: 'typeMenuiserie',
        label: 'Type de travaux',
        type: 'select',
        required: true,
        options: ['Porte', 'Fenêtre / volet', 'Meuble sur mesure', 'Cuisine équipée', 'Parquet / plancher', 'Charpente / toiture', 'Réparation / rénovation', 'Autre'],
      },
      {
        key: 'materiau',
        label: 'Matériau préféré',
        type: 'select',
        options: ['Bois massif', 'Contreplaqué / aggloméré', 'Aluminium', 'PVC', 'Peu importe / conseiller moi'],
      },
      {
        key: 'intExterieur',
        label: 'Intérieur ou extérieur ?',
        type: 'select',
        options: ['Intérieur', 'Extérieur', 'Les deux'],
      },
      {
        key: 'dimensions',
        label: 'Dimensions approximatives',
        type: 'text',
        placeholder: 'Ex: 2m x 0.9m, ou surface de 15m²…',
      },
    ],
  },

  // ── Mécanique ──────────────────────────────────────────────────────────────
  mecanicien: {
    sectionTitle: 'Détails sur votre véhicule',
    sectionIcon: '🚗',
    color: 'slate',
    fields: [
      {
        key: 'marque',
        label: 'Marque du véhicule',
        type: 'text',
        required: true,
        placeholder: 'Ex: Toyota, Peugeot, Honda…',
      },
      {
        key: 'modele',
        label: 'Modèle',
        type: 'text',
        placeholder: 'Ex: Corolla, 308, CB125…',
      },
      {
        key: 'typeProbleme',
        label: 'Type de problème',
        type: 'select',
        required: true,
        options: ['Bruit anormal', 'Panne / ne démarre pas', 'Entretien régulier (vidange…)', 'Embrayage', 'Freins', 'Climatisation véhicule', 'Carrosserie', 'Pneus', 'Diagnostic OBD', 'Autre'],
      },
      {
        key: 'vehiculeRoulant',
        label: 'Véhicule en état de rouler ?',
        type: 'select',
        options: ['Oui', 'Non — à tracter / récupérer'],
      },
      {
        key: 'kilometrage',
        label: 'Kilométrage approximatif',
        type: 'number',
        placeholder: 'Ex: 85000',
        unit: 'km',
      },
    ],
  },

  // ── Maçonnerie ─────────────────────────────────────────────────────────────
  macon: {
    sectionTitle: 'Détails de votre chantier maçonnerie',
    sectionIcon: '🧱',
    color: 'orange',
    fields: [
      {
        key: 'typeTravaux',
        label: 'Type de travaux',
        type: 'select',
        required: true,
        options: ['Construction neuve', 'Rénovation / agrandissement', 'Carrelage / dallage', 'Enduit / crépissage', 'Démolition', 'Fondations', 'Mur / clôture', 'Autre'],
      },
      {
        key: 'superficie',
        label: 'Surface approximative',
        type: 'number',
        placeholder: 'Ex: 50',
        unit: 'm²',
      },
      {
        key: 'materiaux',
        label: 'Matériaux disponibles ?',
        type: 'select',
        options: ['Oui — matériaux fournis', 'Non — à inclure dans le devis', 'Partiellement'],
      },
      {
        key: 'etage',
        label: 'Niveau du chantier',
        type: 'select',
        options: ['Rez-de-chaussée', '1er étage', '2e étage ou plus', 'Sous-sol'],
      },
    ],
  },

  // ── Informatique ───────────────────────────────────────────────────────────
  informaticien: {
    sectionTitle: 'Détails de votre problème informatique',
    sectionIcon: '💻',
    color: 'indigo',
    fields: [
      {
        key: 'typeProbleme',
        label: 'Type de problème',
        type: 'select',
        required: true,
        options: ['Virus / Malware', 'Panne matérielle (hardware)', 'Installation logiciel', 'Réseau / Internet / WiFi', 'Récupération de données', 'Maintenance / nettoyage', 'Autre'],
      },
      {
        key: 'os',
        label: 'Système d\'exploitation',
        type: 'select',
        options: ['Windows', 'macOS', 'Linux', 'Android', 'iOS / iPhone', 'Autre'],
      },
      {
        key: 'appareil',
        label: 'Appareil concerné',
        type: 'select',
        options: ['Ordinateur fixe (PC)', 'Ordinateur portable (laptop)', 'Imprimante / scanner', 'Téléphone / tablette', 'Serveur / NAS', 'Autre'],
      },
      {
        key: 'urgence',
        label: 'Urgence',
        type: 'select',
        options: ['Oui — bloquant pour mon travail', 'Non — quand disponible', 'Flexible'],
      },
    ],
  },

  // ── Climatisation ──────────────────────────────────────────────────────────
  climatisation: {
    sectionTitle: 'Détails de votre climatiseur',
    sectionIcon: '❄️',
    color: 'cyan',
    fields: [
      {
        key: 'typeAppareil',
        label: 'Type d\'appareil',
        type: 'select',
        required: true,
        options: ['Split mural', 'Cassette plafond', 'Climatiseur de fenêtre', 'Portable', 'Gainable'],
      },
      {
        key: 'marque',
        label: 'Marque',
        type: 'text',
        placeholder: 'Ex: Daikin, Samsung, Gree…',
      },
      {
        key: 'intervention',
        label: 'Type d\'intervention',
        type: 'select',
        required: true,
        options: ['Installation neuve', 'Entretien / nettoyage', 'Panne / ne refroidit plus', 'Recharge gaz', 'Désinstallation'],
      },
      {
        key: 'puissance',
        label: 'Puissance (si connue)',
        type: 'text',
        placeholder: 'Ex: 12000 BTU, 1.5 CV…',
      },
    ],
  },

  // ── Coiffure ───────────────────────────────────────────────────────────────
  coiffeur: {
    sectionTitle: 'Détails de votre prestation coiffure',
    sectionIcon: '✂️',
    color: 'fuchsia',
    fields: [
      {
        key: 'typePrestation',
        label: 'Type de prestation',
        type: 'select',
        required: true,
        options: ['Coupe simple', 'Tresses / nattes', 'Locks / dreadlocks', 'Coloration', 'Défrisage / lissage', 'Traitement / soin capillaire', 'Coiffure de cérémonie (mariage…)', 'Barbier (barbe / rasage)'],
      },
      {
        key: 'longueurCheveux',
        label: 'Longueur des cheveux',
        type: 'select',
        options: ['Courts', 'Mi-longs', 'Longs', 'Très longs'],
      },
      {
        key: 'lieuPrestation',
        label: 'Lieu de la prestation',
        type: 'select',
        options: ['À mon domicile', 'Au salon du prestataire', 'Flexible'],
      },
      {
        key: 'pour',
        label: 'Pour qui ?',
        type: 'select',
        options: ['Femme', 'Homme', 'Enfant'],
      },
    ],
  },

  // ── Jardinage ─────────────────────────────────────────────────────────────
  jardinier: {
    sectionTitle: 'Détails de votre jardin',
    sectionIcon: '🌿',
    color: 'green',
    fields: [
      {
        key: 'typeTravaux',
        label: 'Type de travaux',
        type: 'select',
        required: true,
        options: ['Entretien régulier', 'Aménagement paysager', 'Nettoyage / débroussaillage', 'Taille de haies', 'Plantation', 'Gazon / pelouse', 'Système d\'arrosage'],
      },
      {
        key: 'superficie',
        label: 'Surface du jardin',
        type: 'number',
        placeholder: 'Ex: 200',
        unit: 'm²',
      },
      {
        key: 'frequence',
        label: 'Fréquence souhaitée',
        type: 'select',
        options: ['Ponctuel (une seule fois)', 'Hebdomadaire', 'Bi-mensuel', 'Mensuel'],
      },
    ],
  },

  // ── Nettoyage ─────────────────────────────────────────────────────────────
  nettoyage: {
    sectionTitle: 'Détails de votre prestation nettoyage',
    sectionIcon: '🧹',
    color: 'teal',
    fields: [
      {
        key: 'typeLieu',
        label: 'Type de lieu',
        type: 'select',
        required: true,
        options: ['Appartement', 'Maison / villa', 'Bureau / commerce', 'Chantier après travaux', 'Véhicule'],
      },
      {
        key: 'superficie',
        label: 'Surface approximative',
        type: 'number',
        placeholder: 'Ex: 100',
        unit: 'm²',
      },
      {
        key: 'frequence',
        label: 'Fréquence',
        type: 'select',
        options: ['Ponctuel', 'Hebdomadaire', 'Mensuel'],
      },
      {
        key: 'produitsInclus',
        label: 'Produits de nettoyage fournis ?',
        type: 'select',
        options: ['Oui — à ma charge', 'Non — à inclure dans le devis'],
      },
    ],
  },

  // ── Garde d'enfants ────────────────────────────────────────────────────────
  'garde enfants': {
    sectionTitle: 'Détails pour la garde d\'enfants',
    sectionIcon: '👶',
    color: 'rose',
    fields: [
      {
        key: 'nombreEnfants',
        label: 'Nombre d\'enfants',
        type: 'number',
        required: true,
        placeholder: 'Ex: 2',
      },
      {
        key: 'ageEnfants',
        label: 'Âge(s) des enfants',
        type: 'text',
        placeholder: 'Ex: 2 ans, 5 ans',
      },
      {
        key: 'horaires',
        label: 'Horaires souhaités',
        type: 'text',
        placeholder: 'Ex: Lun-Ven 8h-17h',
      },
      {
        key: 'lieuGarde',
        label: 'Lieu de garde',
        type: 'select',
        options: ['À mon domicile', 'Chez le prestataire', 'À définir'],
      },
    ],
  },

  // ── Cours particuliers ─────────────────────────────────────────────────────
  cours: {
    sectionTitle: 'Détails sur les cours souhaités',
    sectionIcon: '📚',
    color: 'violet',
    fields: [
      {
        key: 'matiere',
        label: 'Matière / domaine',
        type: 'text',
        required: true,
        placeholder: 'Ex: Mathématiques, Anglais, Guitare…',
      },
      {
        key: 'niveau',
        label: 'Niveau de l\'élève',
        type: 'select',
        options: ['Primaire', 'Collège', 'Lycée', 'Université / adulte', 'Professionnel'],
      },
      {
        key: 'frequence',
        label: 'Fréquence souhaitée',
        type: 'select',
        options: ['1 fois/semaine', '2 fois/semaine', '3 fois/semaine ou plus', 'Intensif'],
      },
      {
        key: 'format',
        label: 'Format',
        type: 'select',
        options: ['En présentiel (à domicile)', 'En ligne (visio)', 'Les deux'],
      },
    ],
  },
};

/** Retourne la config de champs métier pour un domaine donné.
 *  La recherche est insensible à la casse et tolère des variantes courantes. */
export function getDomainConfig(domain?: string): DomainQuoteConfig | null {
  if (!domain) return null;
  const normalized = domain.toLowerCase().trim();

  // Recherche directe
  if (CONFIGS[normalized]) return CONFIGS[normalized];

  // Variantes / synonymes
  const aliases: Record<string, string> = {
    'plomberie': 'plombier',
    'électricité': 'electricien',
    'electricite': 'electricien',
    'electricien': 'electricien',
    'électricien': 'electricien',
    'peinture': 'peintre',
    'menuiserie': 'menuisier',
    'mécanique': 'mecanicien',
    'mecanique': 'mecanicien',
    'mécanicien': 'mecanicien',
    'maçonnerie': 'macon',
    'maconnerie': 'macon',
    'maçon': 'macon',
    'informatique': 'informaticien',
    'it': 'informaticien',
    'clim': 'climatisation',
    'climatiseur': 'climatisation',
    'coiffure': 'coiffeur',
    'jardinage': 'jardinier',
    'nettoyeur': 'nettoyage',
    'femme de ménage': 'nettoyage',
    'femme de menage': 'nettoyage',
    'ménage': 'nettoyage',
    'menage': 'nettoyage',
    'babysitter': 'garde enfants',
    'baby-sitter': 'garde enfants',
    'cours particuliers': 'cours',
    'professeur': 'cours',
  };

  const key = aliases[normalized];
  if (key && CONFIGS[key]) return CONFIGS[key];

  // Recherche partielle (le domaine contient un mot-clé)
  for (const [keyword, configKey] of Object.entries(aliases)) {
    if (normalized.includes(keyword) || keyword.includes(normalized)) {
      if (CONFIGS[configKey]) return CONFIGS[configKey];
    }
  }
  for (const configKey of Object.keys(CONFIGS)) {
    if (normalized.includes(configKey) || configKey.includes(normalized)) {
      return CONFIGS[configKey];
    }
  }

  return null;
}
