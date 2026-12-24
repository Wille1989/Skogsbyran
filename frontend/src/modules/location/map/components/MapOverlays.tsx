import type { Coordinates, PropertyMapOptions, ScreenPoint } from '../types/types';
import type { MapAdapter } from '../adapters/MapAdapter';

import { usePolygonEditing } from '../hooks/usePolygonEditing';
import { MapHandle } from './MapHandle';
import { boundsFor } from '../helpers/map';
import { fitProperty } from '../helpers/view';

import { IconFlag } from '@tabler/icons-react';
import { Fragment } from 'react';

import { MapNameInput } from './MapNameInput';

export function MapOverlays({ map, options }: { map: MapAdapter; options: PropertyMapOptions }) {
    const { editing, change } = usePolygonEditing(options);

    const points = (polygon: Coordinates[]) =>
        polygon
            .map((point) => map.project(point))
            .filter((point): point is ScreenPoint => point !== null);

    const primary = points(options.polygon);

    const asPoints = (polygon: ScreenPoint[]) =>
        polygon.map((point) => `${point.x},${point.y}`).join(' ');

    return (
        <div className="map-overlays" aria-label="Fastighetens kartobjekt">
            <svg className="map-geometries" aria-hidden="true">
                {options.otherPolygons?.map((polygon, index) => (
                    <polygon
                        key={index}
                        points={asPoints(points(polygon))}
                        className="map-polygon is-secondary"
                    />
                ))}

                {primary.length >= 3 ? (
                    <polygon points={asPoints(primary)} className="map-polygon" />
                ) : (
                    <polyline points={asPoints(primary)} className="map-polygon is-draft" />
                )}
            </svg>

            {(options.readOnly || options.onAreaNameChange) &&
                options.areas?.map((area, index) => {
                    const bounds = boundsFor(area.polygon);

                    if (!bounds || area.polygon.length < 3) return null;

                    const screen = map.project({
                        lat: (bounds.north + bounds.south) / 2,
                        lng: (bounds.east + bounds.west) / 2,
                    });

                    if (!screen) return null;

                    const name = area.name.trim() || `Område ${index + 1}`;

                    if (!options.readOnly && options.onAreaNameChange) {
                        return (
                            <MapNameInput
                                key={area.id ?? index}
                                screen={screen}
                                name={area.name}
                                label={`Namn på område ${index + 1}`}
                                focus={
                                    options.nameFocus?.kind === 'area' &&
                                    options.nameFocus.index === index
                                }
                                onChange={(name) => options.onAreaNameChange?.(index, name)}
                            />
                        );
                    }

                    return (
                        <button
                            key={area.id ?? index}
                            type="button"
                            className="map-area-flag"
                            style={{ left: screen.x, top: screen.y }}
                            aria-label={`Zooma till ${name}`}
                            title={`Zooma till ${name}`}
                            onPointerDown={(event) => event.stopPropagation()}
                            onDoubleClick={(event) => event.stopPropagation()}
                            onClick={(event) => {
                                event.stopPropagation();
                                fitProperty(map, area.polygon);
                            }}
                        >
                            <IconFlag size={22} aria-hidden="true" />
                            <span>{name}</span>
                        </button>
                    );
                })}

            {editing &&
                options.polygon.map((position, index) => {
                    const screen = map.project(position);

                    return (
                        screen && (
                            <MapHandle
                                key={`vertex-${index}`}
                                map={map}
                                position={position}
                                screen={screen}
                                kind="map-vertex"
                                label={`Hörn ${index + 1}. Dra eller använd piltangenter. Delete tar bort hörnet.`}
                                onMove={(position) => change({ type: 'move', index, position })}
                                onRemove={() => change({ type: 'remove', index })}
                            />
                        )
                    );
                })}

            {editing &&
                options.polygon.length >= 2 &&
                options.polygon.map((point, index) => {
                    // Two-point drafts have one edge; closed polygons also have a final edge.
                    if (options.polygon.length === 2 && index === 1) {
                        return null;
                    }

                    const next = options.polygon[(index + 1) % options.polygon.length];
                    const edgeStart = map.project(point);
                    const edgeEnd = map.project(next);

                    if (!edgeStart || !edgeEnd) {
                        return null;
                    }

                    const screen = {
                        x: (edgeStart.x + edgeEnd.x) / 2,
                        y: (edgeStart.y + edgeEnd.y) / 2,
                    };

                    const position = map.unproject(screen);

                    if (!position) {
                        return null;
                    }

                    return (
                        <MapHandle
                            key={`edge-${index}`}
                            map={map}
                            position={position}
                            screen={screen}
                            kind="map-midpoint"
                            label={`Lägg till hörn på kant ${index + 1}`}
                            onStart={() => change({ type: 'insert', index: index + 1, position })}
                            onMove={(position) => change({ type: 'move', index: index + 1, position })}
                            onCancel={() => change({ type: 'remove', index: index + 1 })}
                            onActivate={() => change({ type: 'insert', index: index + 1, position })}
                        />
                    );
                })}

            {options.marker &&
                (() => {
                    const screen = map.project(options.marker);

                    return (
                        screen && (
                            <MapHandle
                                map={map}
                                position={options.marker}
                                screen={screen}
                                kind="map-main-marker"
                                label="Fastighetens huvudposition"
                                onMove={
                                    !options.readOnly && options.mode === 'marker'
                                        ? options.onSetMarker
                                        : undefined
                                }
                            />
                        )
                    );
                })()}

            {options.pois?.map((poi, index) => {
                const position = { lat: poi.latitude, lng: poi.longitude };
                const screen = map.project(position);

                return (
                    screen && (
                        <Fragment key={poi.id ?? index}>
                            <MapHandle
                                map={map}
                                position={position}
                                screen={screen}
                                kind="map-poi"
                                text={
                                    !options.readOnly && options.onPoiNameChange ? undefined : poi.name
                                }
                                label={`${poi.name}${poi.description ? ': ' + poi.description : ''}`}
                                onMove={
                                    !options.readOnly && options.mode === 'poi' && options.onMovePoi
                                        ? (position) => options.onMovePoi?.(index, position)
                                        : undefined
                                }
                            />

                            {!options.readOnly && options.onPoiNameChange && (
                                <MapNameInput
                                    screen={{ x: screen.x + 32, y: screen.y }}
                                    name={poi.name}
                                    label={`Namn på POI ${index + 1}`}
                                    focus={
                                        options.nameFocus?.kind === 'poi' &&
                                        options.nameFocus.index === index
                                    }
                                    onChange={(name) => options.onPoiNameChange?.(index, name)}
                                />
                            )}
                        </Fragment>
                    )
                );
            })}
        </div>
    );
}
