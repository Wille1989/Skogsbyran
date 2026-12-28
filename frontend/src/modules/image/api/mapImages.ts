import { apiFetch } from '@/shared/api/apiFetch';
import { baseURL } from '@/shared/config/baseURL';

export type MapSheet = {
    src: string;
    scale: { label: string; pixels: number };
};

export type MapImages = {
    detail: MapSheet;
    mask: string;
    nearby: MapSheet & { factor: number };
    region: MapSheet & { factor: number };
};

export function getMapImages(designation: string) {
    return apiFetch<MapImages>(baseURL + '/admin/map-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ designation }),
    });
}
