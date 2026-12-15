import { Request, Response } from "express";
import { Project } from "../models/Project.model";
import cloudinary from "../config/cloudinary"; // Keep this ES6 import
import fs from "fs";

// --- CREATE PROJECT ---
export const createProject = async (req: Request, res: Response) => {
  try {
    // 1. Vérifie si le fichier existe
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Image requise" });
    }

    // 2. Upload vers Cloudinary (On s'assure que cloudinary est défini)
    if (!cloudinary || !cloudinary.uploader) {
      throw new Error("Le service Cloudinary n'est pas configuré correctement");
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "portfolio_projects",
    });

    // 3. Supprime le fichier local après upload
    fs.unlinkSync(req.file.path);

    // 4. Crée le projet avec l'objet image structuré pour ton modèle
    const project = await Project.create({
      ...req.body,
      image: {
        publicId: result.public_id,
        url: result.secure_url,
      },
    });

    res.status(201).json({ success: true, data: project });
  } catch (error: any) {
    console.error("Erreur détaillée:", error); // Pour voir l'erreur dans ta console VS Code
    res.status(500).json({ success: false, message: error.message });
  }
};



// --- UPDATE PROJECT ---
export const updateProject = async (req: Request, res: Response) => {
  try {
    let updateData = { ...req.body };

    // Si une nouvelle image est téléchargée
    if (req.file) {
      // 1. Upload la nouvelle image
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "portfolio_projects",
      });

      // 2. Ajouter les nouvelles infos d'image aux données de mise à jour
      updateData.image = {
        publicId: result.public_id,
        url: result.secure_url,
      };

      // 3. Nettoyage local
      fs.unlinkSync(req.file.path);

      // OPTIONNEL : Supprimer l'ancienne image sur Cloudinary ici si nécessaire
    }

    const project = await Project.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Projet non trouvé" });
    }

    res.status(200).json({ success: true, data: project });
  } catch (error: any) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(400).json({ success: false, message: error.message });
  }
};

// --- GET ALL PROJECTS ---
export const getAllProjects = async (req: Request, res: Response) => {
  try {
    const projects = await Project.find().sort({ order: 1, createdAt: -1 });
    res
      .status(200)
      .json({ success: true, count: projects.length, data: projects });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- GET SINGLE PROJECT ---
export const getProject = async (req: Request, res: Response) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Projet non trouvé" });
    res.status(200).json({ success: true, data: project });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- DELETE PROJECT ---
export const deleteProject = async (req: Request, res: Response) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: "Projet non trouvé" });

    // Supprimer l'image sur Cloudinary
    await cloudinary.uploader.destroy(project.image.publicId);

    res.status(200).json({ success: true, message: "Projet supprimé" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
