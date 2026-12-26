// Tout ce qui change facilement : les liens et la liste des videos, dans l'ordre d'affichage.
// debut = a quelle seconde la video demarre quand on clique ; genre = petit texte a droite du titre.
self.REGLAGES = {
  instagram: 'https://www.instagram.com/studio_opn/',
  tiktok: 'https://www.tiktok.com/@opn_studio',
  x: 'https://x.com/SEB_DZN',
  films: [
    { id: 'oppenheimer', titre: 'Oppenheimer',        genre: 'Bande-annonce', debut: 7.15 },
    { id: 'odyssey',     titre: 'The Odyssey',        genre: 'Bande-annonce', debut: 6.95 },
    { id: 'creator',     titre: 'The Creator',        genre: 'Bande-annonce', debut: 5.9 },
    { id: 'etoile',      titre: 'L’étoile respire',   genre: 'Making-of',     debut: 0 },
    { id: 'cyclope',     titre: 'Le cri du cyclope',  genre: 'Making-of',     debut: 0 },
    { id: 'showreel',    titre: 'Showreel 2026',      genre: 'Tout en 78 secondes', debut: 0 }
  ]
};
