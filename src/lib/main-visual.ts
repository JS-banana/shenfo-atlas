import type { CollectionEntry } from "astro:content";

type EntryData = Pick<
  CollectionEntry<"deities">["data"],
  "name" | "illustration" | "images"
>;
type Photo = NonNullable<EntryData["images"]>["main"];

export function getPhotoAlt(name: string, photo: Photo) {
  return `${name}，${photo.location_or_object}。画面中：${photo.target_in_frame}。`;
}

export function getMainVisual(data?: EntryData) {
  if (data?.illustration) {
    const { file, verified_features } = data.illustration;
    return {
      kind: "illustration" as const,
      file,
      alt: `${data.name}，${verified_features.join("；")}。`,
    };
  }

  if (data?.images) {
    const photo = data.images.main;
    return {
      kind: "photo" as const,
      file: photo.file,
      alt: getPhotoAlt(data.name, photo),
      photo,
    };
  }
}
