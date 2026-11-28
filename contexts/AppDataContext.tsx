import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { beautyProviders } from "@/constants/data/artists";
import { loadProfessionals } from "@/services/catalog";
import type { IProfessional } from "@/constants/types/artists";

export type RoutineItem = {
  id: string;
  title: string;
  completed: boolean;
};

type AppDataContextValue = {
  bookmarkedArtistIds: string[];
  professionals: IProfessional[];
  catalogError: string | null;
  routineItems: RoutineItem[];
  toggleBookmark: (artistId: string | number) => void;
  addRoutineItem: (title: string) => void;
  toggleRoutineItem: (id: string) => void;
  removeRoutineItem: (id: string) => void;
};

const BOOKMARKS_KEY = "glowdrop.bookmarkedArtists";
const ROUTINE_KEY = "glowdrop.routineItems";
const initialRoutineItems: RoutineItem[] = [
  { id: "cleanser", title: "Skin cleanser", completed: false },
  { id: "antioxidants", title: "Use antioxidants", completed: false },
  { id: "moisturizer", title: "Moisturise face skin", completed: false },
  { id: "eyes", title: "Eyes area", completed: false },
];

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: React.PropsWithChildren) {
  const [bookmarkedArtistIds, setBookmarkedArtistIds] = useState<string[]>([]);
  const [professionals, setProfessionals] = useState(beautyProviders);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [routineItems, setRoutineItems] = useState(initialRoutineItems);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    let active = true;
    loadProfessionals()
      .then((items) => {
        if (active) setProfessionals(items);
      })
      .catch((error: unknown) => {
        console.error("Could not load the service and artist catalog.", error);
        if (active) setCatalogError("Could not load the latest catalog. Showing saved sample artists.");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    AsyncStorage.multiGet([BOOKMARKS_KEY, ROUTINE_KEY])
      .then(([bookmarksEntry, routineEntry]) => {
        if (!active) return;
        if (bookmarksEntry[1]) {
          const parsed: unknown = JSON.parse(bookmarksEntry[1]);
          if (Array.isArray(parsed) && parsed.every((value) => typeof value === "string")) {
            setBookmarkedArtistIds(parsed);
          }
        }
        if (routineEntry[1]) {
          const parsed: unknown = JSON.parse(routineEntry[1]);
          if (
            Array.isArray(parsed) &&
            parsed.every(
              (value) =>
                typeof value.id === "string" &&
                typeof value.title === "string" &&
                typeof value.completed === "boolean"
            )
          ) {
            setRoutineItems(parsed);
          }
        }
      })
      .catch((error: unknown) => {
        console.error("Could not load saved Glowdrop preferences.", error);
      })
      .finally(() => {
        if (active) setStorageReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarkedArtistIds)).catch(
      (error: unknown) => console.error("Could not save artist bookmarks.", error)
    );
    AsyncStorage.setItem(ROUTINE_KEY, JSON.stringify(routineItems)).catch(
      (error: unknown) => console.error("Could not save routine items.", error)
    );
  }, [bookmarkedArtistIds, routineItems, storageReady]);

  const value = useMemo<AppDataContextValue>(
    () => ({
      bookmarkedArtistIds,
      professionals,
      catalogError,
      routineItems,
      toggleBookmark: (artistId) => {
        const id = String(artistId);
        setBookmarkedArtistIds((current) =>
          current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
        );
      },
      addRoutineItem: (title) => {
        const normalizedTitle = title.trim();
        if (!normalizedTitle) return;
        setRoutineItems((current) => [
          ...current,
          { id: `${Date.now()}`, title: normalizedTitle, completed: false },
        ]);
      },
      toggleRoutineItem: (id) => {
        setRoutineItems((current) =>
          current.map((item) =>
            item.id === id ? { ...item, completed: !item.completed } : item
          )
        );
      },
      removeRoutineItem: (id) => {
        setRoutineItems((current) => current.filter((item) => item.id !== id));
      },
    }),
    [bookmarkedArtistIds, catalogError, professionals, routineItems]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) throw new Error("useAppData must be used within AppDataProvider.");
  return context;
}
