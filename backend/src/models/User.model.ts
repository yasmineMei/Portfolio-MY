import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  role: "admin"; // Un seul rôle possible
  // Incrémenté à chaque changement de mot de passe : les jetons plus anciens
  // portent une version différente et sont refusés.
  tokenVersion: number;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  createdAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema<IUser> = new Schema({
  email: {
    type: String,
    required: [true, "L'email est requis"],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, "Le mot de passe est requis"],
    minlength: [6, "Le mot de passe doit faire au moins 6 caractères"],
    select: false,
  },
  name: {
    type: String,
    required: [true, "Le nom est requis"],
    trim: true,
  },
  role: {
    type: String,
    enum: ["admin"], // On ne permet que "admin"
    default: "admin", // Tout utilisateur créé sera admin
  },
  tokenVersion: {
    type: Number,
    default: 0,
  },
  passwordResetToken: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hashage du mot de passe avant sauvegarde
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Méthode de comparaison
UserSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Filet de sécurité : le mot de passe (même haché) ne sort jamais en JSON.
UserSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const safe = ret as unknown as Record<string, unknown>;
    delete safe.password;
    delete safe.passwordResetToken;
    delete safe.passwordResetExpires;
    delete safe.tokenVersion;
    return safe;
  },
});

export const User = mongoose.model<IUser>("User", UserSchema);
