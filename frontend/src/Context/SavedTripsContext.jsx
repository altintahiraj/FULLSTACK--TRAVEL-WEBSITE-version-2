import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const SavedTripsContext = createContext(null);

const STORAGE_KEY = "travel_saved_trips";

function safeParse(raw, fallback) {
  try {
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function readInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? safeParse(raw, []) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function SavedTripsProvider({ children }) {
  const [saved, setSaved] = useState(() => readInitial());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // ignore
    }
  }, [saved]);

  const value = useMemo(() => {
    const isSaved = (key) => saved.some((t) => t.key === key);

    const add = (trip) => {
      if (!trip?.key) return;
      setSaved((prev) => {
        if (prev.some((t) => t.key === trip.key)) return prev;
        return [trip, ...prev];
      });
    };

    const remove = (key) => {
      setSaved((prev) => prev.filter((t) => t.key !== key));
    };

    const toggle = (trip) => {
      if (!trip?.key) return;
      setSaved((prev) => {
        const exists = prev.some((t) => t.key === trip.key);
        return exists ? prev.filter((t) => t.key !== trip.key) : [trip, ...prev];
      });
    };

    return { saved, add, remove, toggle, isSaved };
  }, [saved]);

  return <SavedTripsContext.Provider value={value}>{children}</SavedTripsContext.Provider>;
}

export function useSavedTrips() {
  return useContext(SavedTripsContext);
}
