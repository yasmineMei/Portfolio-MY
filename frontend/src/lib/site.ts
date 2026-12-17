/**
 * Coordonnées et liens publics, au même endroit pour tout le site.
 * Instagram n'est pas affiché : aucun lien fourni.
 */
export const SITE = {
  name: "Meite Mariama Yasmine",
  shortName: "Meite Yasmine",
  title: "Développeuse Full-Stack Web & Mobile",
  email: "meiteyasmine90@gmail.com",
  phoneDisplay: "+216 54 665 760",
  phoneHref: "tel:+21654665760",
  cvUrl: "/assets/CV.pdf",
  cvFileName: "CV_Meite_Mariama_Yasmine_Developpeuse.pdf",
};

export const GITHUB_PROFILE = "https://github.com/yasmineMei";

export const SOCIAL_LINKS = [
  { name: "LinkedIn", href: "https://www.linkedin.com/in/yasmine-meite-696391302" },
  { name: "GitHub", href: GITHUB_PROFILE },
  { name: "Facebook", href: "https://www.facebook.com/yasmine.meite.627076/" },
] as const;

export type SocialName = (typeof SOCIAL_LINKS)[number]["name"];

/** Attributs à mettre sur tout lien externe. */
export const EXTERNAL_LINK = { target: "_blank", rel: "noopener noreferrer" } as const;
