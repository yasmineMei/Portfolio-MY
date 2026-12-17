import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent, type ChangeEvent } from "react";
import { FaLinkedin, FaGithub, FaPhone, FaMailBulk, FaMapPin, FaFacebook } from "react-icons/fa";
import { apiRequest, errorMessage } from "@/lib/http";
import { EXTERNAL_LINK, SITE, SOCIAL_LINKS, type SocialName } from "@/lib/site";
import { Apparition } from "@/components/apparition";
import { REACTION_BOUTON } from "@/lib/animations";

export const Route = createFileRoute("/_home/contact")({
  component: RouteComponent,
});

const SOCIAL_ICONS: Record<SocialName, typeof FaGithub> = {
  LinkedIn: FaLinkedin,
  GitHub: FaGithub,
  Facebook: FaFacebook,
};

type Field = "name" | "email" | "subject" | "message";
type FormValues = Record<Field, string>;

const EMPTY_FORM: FormValues = { name: "", email: "", subject: "", message: "" };

// Mêmes règles que le serveur
const RULES = { subjectMin: 5, messageMin: 10, messageMax: 5000 };

function validate(values: FormValues): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  if (values.name.trim() === "") errors.name = "Indiquez votre nom.";
  if (values.email.trim() === "") {
    errors.email = "Indiquez votre adresse e-mail.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Adresse e-mail invalide (exemple : nom@domaine.com).";
  }
  if (values.subject.trim().length < RULES.subjectMin) {
    errors.subject = `Le sujet doit contenir au moins ${RULES.subjectMin} caractères.`;
  }
  const messageLength = values.message.trim().length;
  if (messageLength < RULES.messageMin) {
    errors.message = `Le message doit contenir au moins ${RULES.messageMin} caractères.`;
  } else if (messageLength > RULES.messageMax) {
    errors.message = `Le message est trop long (${RULES.messageMax} caractères maximum).`;
  }
  return errors;
}

function RouteComponent() {
  const [formData, setFormData] = useState<FormValues>(EMPTY_FORM);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const errors = validate(formData);
  const isFormValid = Object.keys(errors).length === 0;
  const showError = (field: Field) =>
    (touched[field] || submitAttempted) && errors[field] ? errors[field] : undefined;

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSubmitError(null);
  };

  const handleBlur = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = e.target.name as Field;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setSubmitSuccess(false);
    if (!isFormValid) {
      const firstInvalid = (Object.keys(errors) as Field[])[0];
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await apiRequest("/api/messages", {
        method: "POST",
        body: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
        },
      });
      setSubmitSuccess(true);
      setFormData(EMPTY_FORM);
      setTouched({});
      setSubmitAttempted(false);
    } catch (error) {
      setSubmitError(
        `Le message n'a pas pu être envoyé. ${errorMessage(error)} Vous pouvez aussi m'écrire directement à ${SITE.email}.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field: Field) =>
    `w-full px-3 sm:px-4 py-2.5 sm:py-3 border-2 ${
      showError(field) ? "border-red-400" : "border-gray-200"
    } rounded-xl bg-white text-gray-900 focus:border-[#c76140] focus:ring-2 focus:ring-[#c76140]/20 transition-all outline-none text-sm sm:text-base`;

  const fieldProps = (field: Field) => ({
    id: field,
    name: field,
    value: formData[field],
    onChange: handleChange,
    onBlur: handleBlur,
    disabled: isSubmitting,
    "aria-invalid": showError(field) ? true : undefined,
    "aria-describedby": `${field}-hint`,
    className: inputClass(field),
  });

  const fieldHint = (field: Field, hint?: string) => {
    const error = showError(field);
    return (
      <p
        id={`${field}-hint`}
        className={`text-xs sm:text-sm ${error ? "text-red-600" : "text-gray-500"}`}
        aria-live="polite"
      >
        {error ?? hint}
      </p>
    );
  };

  return (
    <main className="flex-1 dark:bg-gray-900 dark:text-white">
      {/* Section Principale : Contact */}
      <section
        className="flex flex-col items-center justify-center w-full mx-auto px-4 sm:px-6 lg:px-8
        pt-20 sm:pt-24 md:pt-28 lg:pt-32 pb-8 sm:pb-10 md:pb-12"
      >
        <Apparition className="max-w-xl text-center">
          <h1 className="text-3xl sm:text-4xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Contactez-
            <span className="text-[#c76140] dark:text-[#e07b5c]">Moi</span>
          </h1>

          <div className="w-20 h-1 bg-[#c76140] mx-auto mt-6 rounded-full mb-3"></div>

          <p className="hero-text text-white font-medium max-w-2xl mx-auto mt-2 text-sm sm:text-base">
            Une question ? Un projet ? N'hésitez pas à me contacter, je vous
            répondrai dans les plus brefs délais.
          </p>
        </Apparition>
      </section>

      {/* Message de succès */}
      {submitSuccess && (
        <Apparition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6" role="status">
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-r-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-green-500"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700">
                  <span className="font-medium">
                    Message envoyé avec succès !
                  </span>{" "}
                  Je vous répondrai dans les plus brefs délais.
                </p>
              </div>
            </div>
          </div>
        </Apparition>
      )}

      {/* Section Formulaire et Infos de Contact */}
      <section className="py-8 sm:py-10 md:py-12 lg:py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Formulaire à gauche */}
            <Apparition className="w-full p-6 sm:p-8 md:p-10 ">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Envoyez-moi un message
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6 text-sm sm:text-base">
                Remplissez le formulaire ci-dessous et je vous répondrai dans les plus brefs délais.
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
                {/* Nom */}
                <div className="space-y-2">
                  <label
                    htmlFor="name"
                    className="block font-semibold text-gray-700 dark:text-gray-300 text-sm sm:text-base"
                  >
                    Nom complet <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...fieldProps("name")}
                    type="text"
                    autoComplete="name"
                    placeholder="Votre nom et prénom"
                  />
                  {fieldHint("name")}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="block font-semibold text-gray-700 dark:text-gray-300 text-sm sm:text-base"
                  >
                    Adresse email <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...fieldProps("email")}
                    type="email"
                    autoComplete="email"
                    placeholder="exemple@domaine.com"
                  />
                  {fieldHint("email")}
                </div>

                {/* Sujet */}
                <div className="space-y-2">
                  <label
                    htmlFor="subject"
                    className="block font-semibold text-gray-700 dark:text-gray-300 text-sm sm:text-base"
                  >
                    Sujet <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...fieldProps("subject")}
                    type="text"
                    autoComplete="off"
                    placeholder="Objet de votre demande"
                  />
                  {fieldHint("subject", `${RULES.subjectMin} caractères minimum.`)}
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <label
                    htmlFor="message"
                    className="block font-semibold text-gray-700 dark:text-gray-300 text-sm sm:text-base"
                  >
                    Votre message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    {...fieldProps("message")}
                    rows={6}
                    maxLength={RULES.messageMax}
                    className={`${inputClass("message")} resize-none`}
                    placeholder="Décrivez votre projet ou votre besoin..."
                  />
                  {fieldHint("message", `${RULES.messageMin} caractères minimum (${formData.message.trim().length} saisi${formData.message.trim().length > 1 ? "s" : ""}).`)}
                </div>

                {/* Bouton */}
                {submitError && (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3 sm:py-4 mt-4 text-white font-bold text-base sm:text-lg 
                    rounded-xl shadow-lg flex items-center justify-center gap-2 group transition duration-200 ease-out
                    ${
                      isSubmitting || !isFormValid
                        ? "bg-gray-400 cursor-not-allowed"
                        : `bg-[#c76140] hover:bg-[#b15438] hover:shadow-xl ${REACTION_BOUTON}`
                    }`}
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        aria-hidden="true"
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      <span>Envoyer le message</span>
                      <svg
                        aria-hidden="true"
                        className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                      </svg>
                    </>
                  )}
                </button>
              </form>
            </Apparition>

            {/* Infos de contact à droite */}
            <Apparition delai={0.1} className="w-full py-6 sm:py-8 lg:py-10">
              <div className="space-y-4 sm:space-y-6 max-w-md mx-auto lg:mx-0">
                {/* Badge Téléphone */}
                <div className="w-full rounded-xl bg-gray-100 dark:bg-gray-900 p-5 sm:p-6 flex flex-col items-center text-center space-y-3 sm:space-y-4 shadow-md">
                  <FaPhone aria-hidden="true" className="text-[#c76140] w-5 h-5 sm:w-6 sm:h-6" />
                  <h2 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white">
                    Numéro de téléphone
                  </h2>
                  <a
                    href={SITE.phoneHref}
                    className="text-gray-700 dark:text-gray-300 text-sm sm:text-base hover:text-[#c76140] dark:hover:text-[#e07b5c] transition-colors"
                  >
                    +216 54 665 760
                  </a>
                </div>

                {/* Badge Email */}
                <div className="w-full rounded-xl bg-gray-100 dark:bg-gray-900 p-5 sm:p-6 flex flex-col items-center text-center space-y-3 sm:space-y-4 shadow-md">
                  <FaMailBulk aria-hidden="true" className="text-[#c76140] w-5 h-5 sm:w-6 sm:h-6" />
                  <h2 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white">
                    Email
                  </h2>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="text-gray-700 dark:text-gray-300 text-sm sm:text-base break-all hover:text-[#c76140] dark:hover:text-[#e07b5c] transition-colors"
                  >
                    meiteyasmine90@gmail.com
                  </a>
                </div>

                {/* Badge Localisation */}
                <div className="w-full rounded-xl bg-gray-100 dark:bg-gray-900 p-5 sm:p-6 flex flex-col items-center text-center space-y-3 sm:space-y-4 shadow-md">
                  <FaMapPin aria-hidden="true" className="text-[#c76140] w-5 h-5 sm:w-6 sm:h-6" />
                  <h2 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white">
                    Localisation
                  </h2>
                  <p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base">
                    Monastir, Tunisie
                  </p>
                </div>

                {/* Badge Réseaux sociaux */}
                <div className="w-full rounded-xl bg-gray-100 dark:bg-gray-900 p-5 sm:p-6 space-y-3 sm:space-y-4 shadow-md">
                  <h2 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white text-center">
                    Réseaux sociaux
                  </h2>

                  <ul className="flex items-center justify-center gap-3 sm:gap-4">
                    {SOCIAL_LINKS.map((social) => {
                      const Icon = SOCIAL_ICONS[social.name];
                      return (
                        <li key={social.name}>
                          <a
                            href={social.href}
                            {...EXTERNAL_LINK}
                            aria-label={`${social.name} (nouvel onglet)`}
                            title={social.name}
                            className={`w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-xl flex items-center justify-center 
                              hover:bg-[#c76140] group shadow-sm ${REACTION_BOUTON}`}
                          >
                            <Icon
                              aria-hidden="true"
                              className="text-[#c76140] group-hover:text-white w-5 h-5 sm:w-6 sm:h-6 transition-colors"
                            />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </Apparition>
          </div>
        </div>
      </section>
    </main>
  );
}
