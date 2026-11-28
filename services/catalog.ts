import {
  collection,
  getDocs,
  type DocumentData,
} from "firebase/firestore";
import { beautyProviders } from "@/constants/data/artists";
import { firestore } from "@/firebaseconfig";
import type { Availability, IProfessional, IService } from "@/constants/types/artists";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(
  record: Record<string, unknown>,
  key: string,
  fallback: string
) {
  const value = record[key];
  return typeof value === "string" ? value : fallback;
}

function normalizeService(value: unknown, fallbackId: string): IService | null {
  if (!isRecord(value)) return null;
  const name = value.name;
  if (typeof name !== "string") return null;
  const id = value.id;
  return {
    id: typeof id === "string" || typeof id === "number" ? id : fallbackId,
    name,
    description: readString(value, "description", ""),
    duration: readString(value, "duration", ""),
    price: readString(value, "price", ""),
  };
}

function normalizeAvailability(
  value: unknown,
  fallback: Availability
): Availability {
  if (!isRecord(value)) return fallback;
  const availability: Availability = { ...fallback };
  for (const [day, hours] of Object.entries(value)) {
    if (hours === "Closed") {
      availability[day] = "Closed";
    } else if (
      isRecord(hours) &&
      typeof hours.start === "string" &&
      typeof hours.end === "string"
    ) {
      availability[day] = { start: hours.start, end: hours.end };
    }
  }
  return availability;
}

function normalizeProfessional(
  id: string,
  data: DocumentData,
  services: IService[]
): IProfessional | null {
  const local = beautyProviders.find((provider) => String(provider.id) === id);
  if (typeof data.name !== "string" && !local) return null;

  const embeddedServices = Array.isArray(data.services)
    ? data.services
        .map((service: unknown, index: number) => normalizeService(service, `${id}-${index}`))
        .filter((service: IService | null): service is IService => service !== null)
    : [];
  const tags = Array.isArray(data.tags)
    ? data.tags.filter((tag: unknown): tag is string => typeof tag === "string")
    : local?.tags ?? [];

  return {
    id: local?.id ?? id,
    name: readString(data, "name", local?.name ?? ""),
    imageUrl:
      typeof data.imageUrl === "string"
        ? data.imageUrl
        : local?.imageUrl ?? require("@/assets/images/artist-4.jpg"),
    rating:
      typeof data.rating === "number" ? data.rating : local?.rating ?? 0,
    price: readString(data, "price", local?.price ?? ""),
    role: readString(data, "role", local?.role ?? "Beauty Professional"),
    reviews:
      typeof data.reviews === "number" ? data.reviews : local?.reviews ?? 0,
    bookmarked: local?.bookmarked ?? false,
    status: readString(data, "status", local?.status ?? "Available"),
    tags,
    about: readString(data, "about", local?.about ?? ""),
    phoneNumber: readString(data, "phoneNumber", local?.phoneNumber ?? ""),
    email: readString(data, "email", local?.email ?? ""),
    address: readString(data, "address", local?.address ?? ""),
    availability: normalizeAvailability(data.availability, local?.availability ?? {}),
    services:
      embeddedServices.length > 0
        ? embeddedServices
        : services.length > 0
          ? services
          : local?.services ?? [],
    reviewsData: local?.reviewsData ?? [],
  };
}

export async function loadProfessionals(): Promise<IProfessional[]> {
  if (!firestore) return beautyProviders;

  const [artistsSnapshot, servicesSnapshot] = await Promise.all([
    getDocs(collection(firestore, "artists")),
    getDocs(collection(firestore, "services")),
  ]);

  const servicesByArtist = new Map<string, IService[]>();
  for (const document of servicesSnapshot.docs) {
    const data = document.data();
    if (typeof data.artistId !== "string") continue;
    const service = normalizeService(data, document.id);
    if (!service) continue;
    servicesByArtist.set(data.artistId, [
      ...(servicesByArtist.get(data.artistId) ?? []),
      service,
    ]);
  }

  if (artistsSnapshot.empty) {
    return beautyProviders.map((provider) => ({
      ...provider,
      services: servicesByArtist.get(String(provider.id)) ?? provider.services,
    }));
  }

  const professionals = artistsSnapshot.docs
    .map((document) =>
      normalizeProfessional(
        document.id,
        document.data(),
        servicesByArtist.get(document.id) ?? []
      )
    )
    .filter((professional): professional is IProfessional => professional !== null);

  return professionals.length > 0 ? professionals : beautyProviders;
}
