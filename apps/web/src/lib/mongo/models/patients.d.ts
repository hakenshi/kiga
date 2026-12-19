import { ObjectId } from "mongodb";


const profileImageTypeEnum = ["avatar", "banner"] as const;
type ProfileImageType = (typeof profileImageTypeEnum)[number];

const genderEnum = [
  "male",
  "female",
  "other",
] as const;

type Gender = (typeof genderEnum)[number];

interface PatitentsDocument {
  _id: ObjectId
  firstName: string
  secondName: string
  birthDate: Date
  gender: Gender
  profileImages: {
    _id: ObjectId
    type: ProfileImageType
    active: boolean
    url: string
  }[]
  createdAt: Date
}
