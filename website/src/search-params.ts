import type { MapViewState } from "@deck.gl/core";

import { DEFAULT_VIEW_STATE, NYC_BOUNDS } from "@/lib/map";
import { clamp } from "@/lib/utils";
import { isCoveredDate, MIN_DATE } from "../shared/day-summary.ts";

export interface HomeSearch {
  date: string;
  m_lng: number;
  m_lat: number;
  m_zm: number;
  m_pt: number;
  m_bn: number;
}

export const DEFAULT_SEARCH: HomeSearch = {
  date: MIN_DATE,
  ...viewStateToSearch(DEFAULT_VIEW_STATE),
};

export function parseSearch(search: Record<string, unknown>): HomeSearch {
  const number = (key: keyof HomeSearch, min: number, max: number) => {
    const value = search[key];
    return typeof value === "number" && Number.isFinite(value)
      ? clamp(value, min, max)
      : (DEFAULT_SEARCH[key] as number);
  };

  return {
    date: isCoveredDate(search.date) ? search.date : DEFAULT_SEARCH.date,
    m_lng: number("m_lng", NYC_BOUNDS.minLongitude, NYC_BOUNDS.maxLongitude),
    m_lat: number("m_lat", NYC_BOUNDS.minLatitude, NYC_BOUNDS.maxLatitude),
    m_zm: number("m_zm", DEFAULT_VIEW_STATE.minZoom, 20),
    m_pt: number("m_pt", 0, 60),
    m_bn: number("m_bn", -180, 180),
  };
}

export function viewStateToSearch(view: MapViewState) {
  const round = (value: number, digits: number) =>
    Number(value.toFixed(digits));
  return {
    m_lng: round(view.longitude, 4),
    m_lat: round(view.latitude, 4),
    m_zm: round(view.zoom, 2),
    m_pt: round(view.pitch ?? 0, 0),
    m_bn: round(view.bearing ?? 0, 0),
  };
}

export function searchToViewState(search: HomeSearch): MapViewState {
  return {
    ...DEFAULT_VIEW_STATE,
    longitude: search.m_lng,
    latitude: search.m_lat,
    zoom: search.m_zm,
    pitch: search.m_pt,
    bearing: search.m_bn,
  };
}
