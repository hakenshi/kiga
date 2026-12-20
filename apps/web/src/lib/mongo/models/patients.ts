import { ObjectId } from "mongodb";

export const profileImageTypeEnum = ["avatar", "banner"] as const;
export type ProfileImageType = (typeof profileImageTypeEnum)[number];

export const genderEnum = ["male", "female", "other"] as const;

export type Gender = (typeof genderEnum)[number];

export interface PatitentsDocument {
  _id: ObjectId;
  userId: ObjectId;
  firstName: string;
  secondName: string;
  birthDate: Date;
  gender: Gender;
  profileImages: {
    _id: ObjectId;
    type: ProfileImageType;
    active: boolean;
    url: string;
  }[];
  createdAt: Date;
}
