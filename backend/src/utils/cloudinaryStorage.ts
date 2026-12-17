import cloudinary from "../config/cloudinary";

export const PROJECT_FOLDER = "portfolio_projects";
export const SCREENSHOT_FOLDER = "portfolio_projects/screenshots";

export interface StoredImage {
  publicId: string;
  url: string;
}

export const uploadImageFile = async (
  filePath: string,
  folder: string,
): Promise<StoredImage> => {
  const result = await cloudinary.uploader.upload(filePath, {
    folder,
    resource_type: "image",
  });
  return { publicId: result.public_id, url: result.secure_url };
};

/**
 * Envoie plusieurs fichiers. Si l'un échoue, ceux déjà envoyés sont supprimés
 * de Cloudinary avant de relancer l'erreur : on ne laisse pas d'images orphelines.
 */
export const uploadImageFiles = async (
  filePaths: string[],
  folder: string,
): Promise<StoredImage[]> => {
  const results = await Promise.allSettled(
    filePaths.map((filePath) => uploadImageFile(filePath, folder)),
  );
  const uploaded = results
    .filter((r): r is PromiseFulfilledResult<StoredImage> => r.status === "fulfilled")
    .map((r) => r.value);
  const failure = results.find((r): r is PromiseRejectedResult => r.status === "rejected");
  if (failure) {
    await destroyImages(uploaded.map((img) => img.publicId));
    throw failure.reason;
  }
  return uploaded;
};

/**
 * Supprime des images de Cloudinary sans jamais faire échouer la requête :
 * l'opération principale (base de données) a déjà réussi à ce stade.
 */
export const destroyImages = async (publicIds: (string | undefined)[]) => {
  const ids = publicIds.filter((id): id is string => Boolean(id));
  if (ids.length === 0) return;
  const results = await Promise.allSettled(
    ids.map((id) => cloudinary.uploader.destroy(id)),
  );
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(`Suppression Cloudinary impossible (${ids[index]}):`, result.reason);
    }
  });
};
