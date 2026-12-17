import mongoose, { Schema, Document } from "mongoose";

export const PROJECT_CATEGORIES = ["Web", "Mobile", "Data Science", "Other"] as const;
export const MAX_SCREENSHOTS = 8;

export interface IScreenshot {
  publicId: string;
  url: string;
  caption?: string;
}

export interface IProject extends Document {
  title: string;
  category: (typeof PROJECT_CATEGORIES)[number];
  description: string;
  // Champs facultatifs : les projets déjà enregistrés restent valides.
  longDescription?: string;
  role?: string;
  features: string[];
  screenshots: IScreenshot[];
  image: {
    publicId: string;
    url: string;
  };
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  /** Code privé : le lien GitHub n'est jamais envoyé au site public. */
  privateCode: boolean;
  featured: boolean;
  order: number; // ordre d'affichage des projets (croissant)
  createdAt: Date;
  updatedAt: Date;
}

const ScreenshotSchema = new Schema<IScreenshot>(
  {
    publicId: { type: String, required: true },
    url: { type: String, required: true },
    caption: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const ProjectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: [true, "Le titre du projet est requis"],
      trim: true,
    },
    category: {
      type: String,
      enum: PROJECT_CATEGORIES,
      default: "Web",
    },
    description: {
      type: String,
      required: [true, "La description du projet est requise"],
      trim: true,
    },
    longDescription: { type: String, trim: true },
    role: { type: String, trim: true },
    features: [{ type: String, trim: true }],
    screenshots: {
      type: [ScreenshotSchema],
      default: [],
      validate: {
        validator: (value: IScreenshot[]) => value.length <= MAX_SCREENSHOTS,
        message: `${MAX_SCREENSHOTS} captures d'écran maximum par projet`,
      },
    },
    image: {
      publicId: { type: String, required: true },
      url: { type: String, required: true },
    },
    technologies: [
      {
        type: String,
        trim: true,
      },
    ],
    liveUrl: String,
    githubUrl: String,
    privateCode: {
      type: Boolean,
      default: false,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

export const Project = mongoose.model<IProject>("Project", ProjectSchema);
