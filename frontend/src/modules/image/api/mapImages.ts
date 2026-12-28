import { apiFetch } from '@/shared/api/apiFetch';

export type MapSheet = {
    src: string;
    scale: { label: string; pixels: number };
};

export type MapImages = {
    detail: MapSheet;
    background: string;
    nearby: MapSheet & { factor: number };
    region: MapSheet & { factor: number };
};

export function getMapImages(designation: string) {
    return apiFetch<MapImages>('/api/map-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ designation }),
    });
}
