/**
 * Pied de page centré, couleur #c76141.
 * « Termes & Conditions » et « Politique de confidentialité » s'ouvrent dans
 * des fenêtres refermables (bouton, clic à l'extérieur ou touche Échap).
 */
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Facebook, Github, Linkedin, X } from "lucide-react";
import { EXTERNAL_LINK, SITE, SOCIAL_LINKS, type SocialName } from "@/lib/site";
import { SECTIONS } from "@/lib/sections";
import { LienSection } from "@/components/lien-section";

const SOCIAL_ICONS: Record<SocialName, typeof Github> = {
  GitHub: Github,
  Facebook: Facebook,
  LinkedIn: Linkedin,
};

export function Footer() {
  const currentYear = new Date().getFullYear();
  const [openModal, setOpenModal] = useState<"terms" | "privacy" | null>(null);

  return (
    <>
      <footer className="relative text-white">
        <svg
          data-name="Layer 1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block w-full"
        >
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
            className="fill-white"
          ></path>
        </svg>

        <div className="footer-text container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 px-6 py-14 md:p-20">
          {/* À propos */}
          <div className="flex flex-col gap-5">
            <h2 className="text-xl text-orange-500">{SITE.shortName}</h2>
            <p>
              Développeuse web et mobile full-stack, passionnée par le code et
              l'expérience utilisateur.
            </p>
          </div>

          {/* Liens */}
          <nav aria-label="Liens du pied de page" className="flex flex-col gap-5 lg:ml-26">
            <ul>
              <li className="text-[16px] list-none font-bold text-orange-500 py-2 uppercase">
                Liens
              </li>
              {SECTIONS.map((section) => (
                <li key={section.id} className="mb-3 list-none">
                  <LienSection section={section.id} className="hover:text-orange-400">
                    {section.label}
                  </LienSection>
                </li>
              ))}
              <li className="list-none">
                <Link to="/contact" className="hover:text-orange-400">Contact</Link>
              </li>
            </ul>
          </nav>

          {/* Légal */}
          <div className="flex flex-col gap-5">
            <ul>
              <li className="text-[16px] list-none font-bold text-orange-500 py-2 uppercase">
                Légal
              </li>
              <li className="mb-3 list-none">
                <button
                  type="button"
                  onClick={() => setOpenModal("terms")}
                  className="text-left hover:text-orange-400 transition-colors duration-200"
                >
                  Termes & Conditions
                </button>
              </li>
              <li className="list-none">
                <button
                  type="button"
                  onClick={() => setOpenModal("privacy")}
                  className="text-left hover:text-orange-400 transition-colors duration-200"
                >
                  Politique de confidentialité
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="flex flex-col gap-5">
            <ul>
              <li className="text-[16px] list-none font-bold text-orange-500 py-2 uppercase">
                Contact
              </li>
              <li className="mb-3 font-bold list-none break-all">
                E-mail :{" "}
                <a href={`mailto:${SITE.email}`} className="hover:text-orange-400">
                  {SITE.email}
                </a>
              </li>
              <li className="font-bold list-none">
                Téléphone :{" "}
                <a href={SITE.phoneHref} className="hover:text-orange-400">
                  {SITE.phoneDisplay}
                </a>
              </li>
            </ul>

            <ul className="flex space-x-4">
              {SOCIAL_LINKS.map((social) => {
                const Icon = SOCIAL_ICONS[social.name];
                return (
                  <li key={social.name} className="list-none">
                    <a
                      href={social.href}
                      {...EXTERNAL_LINK}
                      aria-label={`${social.name} (nouvel onglet)`}
                      title={social.name}
                      className="w-9 h-9 flex items-center justify-center border-none bg-white rounded-full text-black hover:scale-110 transition-transform duration-200"
                    >
                      <Icon size={20} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <p className="footer-text pb-6 text-center text-sm">
          &copy; {currentYear} {SITE.name} — Tous droits réservés.
        </p>
      </footer>

      <LegalModal
        open={openModal === "terms"}
        title="Termes & Conditions"
        onClose={() => setOpenModal(null)}
      >
        <section>
          <h3 className="text-lg font-semibold mb-3 text-gray-800">1. Objet du site</h3>
          <p className="text-sm">
            Ce site est mon portfolio personnel. Il présente mon parcours, mes
            compétences et mes projets, et permet de me contacter.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-3 text-gray-800">2. Propriété intellectuelle</h3>
          <p className="text-sm">
            Les textes, images et réalisations présentés sur ce site m'appartiennent
            ou sont utilisés avec autorisation. Merci de me contacter avant toute
            réutilisation.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-3 text-gray-800">3. Exactitude des informations</h3>
          <p className="text-sm">
            Je m'efforce de garder ce site à jour et exact. Si vous remarquez une
            erreur, n'hésitez pas à me la signaler.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-3 text-gray-800">4. Modification</h3>
          <p className="text-sm">
            Ces conditions peuvent être mises à jour à tout moment ; la version
            en vigueur est celle publiée sur cette page.
          </p>
        </section>
      </LegalModal>

      <LegalModal
        open={openModal === "privacy"}
        title="Politique de confidentialité"
        onClose={() => setOpenModal(null)}
      >
        <section>
          <h3 className="text-lg font-semibold mb-2 text-gray-800">Données collectées</h3>
          <p className="text-sm">
            Le formulaire de contact enregistre uniquement votre nom, votre
            adresse e-mail, le sujet et le contenu de votre message, afin de
            pouvoir vous répondre.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2 text-gray-800">Utilisation</h3>
          <p className="text-sm">
            Ces informations servent seulement à répondre à votre demande. Elles
            ne sont ni vendues, ni partagées, ni utilisées à des fins
            publicitaires. Ce site n'utilise pas d'outil de mesure d'audience.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2 text-gray-800">Suppression</h3>
          <p className="text-sm">
            Vous pouvez à tout moment me demander de consulter ou de supprimer
            votre message en m'écrivant à l'adresse ci-dessous.
          </p>
          <div className="text-sm mt-3 p-4 bg-gray-50 rounded">
            <p className="font-semibold">{SITE.name}</p>
            <p>
              E-mail :{" "}
              <a href={`mailto:${SITE.email}`} className="text-[#c76141] hover:underline">
                {SITE.email}
              </a>
            </p>
          </div>
        </section>
      </LegalModal>
    </>
  );
}

function LegalModal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
      >
        <div className="flex justify-between items-center p-4">
          <h2 id="legal-modal-title" className="text-xl font-bold text-[#c76141]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Fermer"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
          >
            <X className="w-6 h-6 text-gray-600" aria-hidden="true" />
          </button>
        </div>
        <div className="px-6 pb-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          <div className="space-y-6 text-gray-700">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default Footer;
