/**
 * Certifications et formations, de la plus récente à la plus ancienne.
 *
 * `lien` : adresse web du certificat, ou fichier placé dans
 * public/certificats/ (ex. "/certificats/scrum-fundamentals.pdf").
 * Vide : le bouton « Voir le certificat » est masqué.
 *
 * ⚠️ À COMPLÉTER : aucun lien fourni pour les certifications obtenues.
 */

export type StatutCertification = "obtenue" | "en cours";

export interface Certification {
  titre: string;
  organisme: string;
  date: string;
  statut: StatutCertification;
  lien: string;
}

export const CERTIFICATIONS: Certification[] = [
  // Obtenues
  {
    titre: "Scrum Fundamentals Certified (SFC™)",
    organisme: "SCRUMstudy",
    date: "3 avril 2026",
    statut: "obtenue",
    lien: "",
  },
  {
    titre: "Linux Essentials",
    organisme: "Cisco Networking Academy",
    date: "2023 - 2024",
    statut: "obtenue",
    lien: "",
  },
  {
    titre: "Linux Unhatched",
    organisme: "Cisco Networking Academy",
    date: "2022 - 2023",
    statut: "obtenue",
    lien: "",
  },
  // En cours
  {
    titre: "CCNA 1 : Présentation des réseaux",
    organisme: "Cisco Networking Academy, ESPRIM",
    date: "2026",
    statut: "en cours",
    lien: "",
  },
  {
    titre: "Fundamentals of Deep Learning",
    organisme: "NVIDIA Deep Learning Institute",
    date: "2026",
    statut: "en cours",
    lien: "",
  },
  {
    titre: "CS50's Introduction to Artificial Intelligence with Python",
    organisme: "Harvard University, edX",
    date: "2024",
    statut: "en cours",
    lien: "",
  },
];

export const CERTIFICATIONS_OBTENUES = CERTIFICATIONS.filter((c) => c.statut === "obtenue");
export const FORMATIONS_EN_COURS = CERTIFICATIONS.filter((c) => c.statut === "en cours");
