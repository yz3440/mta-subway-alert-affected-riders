import { useMemo } from "react";
import {
  GridLayer,
  type GridLayerPickingInfo,
  HeatmapLayer,
} from "@deck.gl/aggregation-layers";
import type { MapViewState } from "@deck.gl/core";
import DeckGL from "@deck.gl/react";
import { Map } from "react-map-gl/maplibre";

import { MAP_STYLE, NYC_BOUNDS } from "@/lib/map";
import { clamp } from "@/lib/utils";
import type { AffectedStation } from "../../shared/day-summary.ts";

export interface HoveredStations {
  x: number;
  y: number;
  stations: AffectedStation[];
}

const NO_STATIONS: AffectedStation[] = [];

function constrainToNyc<ViewStateT>(viewState: ViewStateT) {
  const { longitude, latitude } = viewState as MapViewState;
  return {
    ...viewState,
    longitude: clamp(
      longitude,
      NYC_BOUNDS.minLongitude,
      NYC_BOUNDS.maxLongitude,
    ),
    latitude: clamp(latitude, NYC_BOUNDS.minLatitude, NYC_BOUNDS.maxLatitude),
  } as ViewStateT & MapViewState;
}

export function RidershipMap({
  stations = NO_STATIONS,
  initialViewState,
  onViewStateChange,
  onHover,
}: {
  stations?: AffectedStation[];
  initialViewState: MapViewState;
  onViewStateChange: (viewState: MapViewState) => void;
  onHover: (hovered: HoveredStations | null) => void;
}) {
  const layers = useMemo(
    () => [
      new GridLayer<AffectedStation>({
        id: "grid",
        data: stations,
        getPosition: (d) => [d.longitude, d.latitude],
        cellSize: 30,
        elevationScale: 8,
        getElevationWeight: (d) => d.affectedRidership * 10,
        colorRange: [
          [255, 255, 255, 240],
          [255, 255, 255, 240],
          [255, 255, 255, 240],
          [255, 255, 255, 240],
        ],
        extruded: true,
        // GPU aggregation does not report which stations were picked.
        gpuAggregation: false,
        pickable: true,
        onHover: (info) => {
          const { x, y, object } =
            info as GridLayerPickingInfo<AffectedStation>;
          const picked = object?.points ?? [];
          onHover(picked.length > 0 ? { x, y, stations: picked } : null);
          return true;
        },
      }),
      new HeatmapLayer<AffectedStation>({
        id: "heatmap",
        data: stations,
        getPosition: (d) => [d.longitude, d.latitude],
        getWeight: (d) => d.affectedRidership,
        radiusPixels: 40,
        colorRange: [
          [255, 255, 255, 240],
          [150, 150, 150, 200],
          [120, 120, 120, 160],
          [100, 100, 100, 150],
          [80, 80, 80, 100],
          [0, 0, 0, 0],
        ],
        debounceTimeout: 250,
        intensity: 0.05,
        threshold: 0.01,
      }),
    ],
    [stations, onHover],
  );

  return (
    <DeckGL
      initialViewState={initialViewState}
      controller={{ doubleClickZoom: true, dragMode: "rotate" }}
      layers={layers}
      onViewStateChange={({ viewState }) => {
        const constrained = constrainToNyc(viewState);
        onViewStateChange(constrained);
        return constrained;
      }}
      getCursor={() => "grab"}
      pickingRadius={10}
    >
      <Map mapStyle={MAP_STYLE} />
    </DeckGL>
  );
}
