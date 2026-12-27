import type {
  bannerColorEnum,
  categoryTypeEnum,
  genderEnum,
  noteTypeEnum,
  profileImageTypeEnum,
  pronounEnum,
  themeVariantEnum,
} from "./index";

declare global {
  type NoteType = (typeof noteTypeEnum)[number];
  type ProfileImageType = (typeof profileImageTypeEnum)[number];
  type Gender = (typeof genderEnum)[number];
  type Pronoun = (typeof pronounEnum)[number];
  type BannerColor = (typeof bannerColorEnum)[number];
  type CategoryType = (typeof categoryTypeEnum)[number];
  type ThemeVariant = (typeof themeVariantEnum)[number];
}
