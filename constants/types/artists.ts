import type { ImageSourcePropType } from "react-native";

export type Availability = {
  [day: string]: { start: string; end: string } | "Closed";
};

export interface IService {
  id: string | number;
  name: string;
  description: string;
  duration: string;
  price: string;
}

export interface IReview {
  id: number;
  reviewerName: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface IProfessional {
  id: string | number;
  name: string;
  imageUrl: ImageSourcePropType | string;
  rating: number;
  price: string;
  role: string;
  reviews: number;
  bookmarked: boolean;
  status: string;
  tags: string[];
  about: string;
  phoneNumber: string;
  email: string;
  address: string;
  availability: Availability;
  services: IService[];
  reviewsData: IReview[];
}
