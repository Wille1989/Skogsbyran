import { baseURL } from "@/shared/config/baseURL";
import { apiFetch } from "@/shared/api/apiFetch";
import {
    type PropertyArea,
    type PropertyAreaPayload,
} from "../types/types";

export function createArea(propertyId: string, payload: PropertyAreaPayload): Promise<PropertyArea> {
    return apiFetch<PropertyArea>(
        `${baseURL}/property/${propertyId}/area`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        }
    );
}

export function updateArea(propertyId: string, areaId: string, payload: PropertyAreaPayload): Promise<PropertyArea> {
    return apiFetch<PropertyArea>(
        `${baseURL}/property/${propertyId}/area/${areaId}/update`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        }
    );
}

export function deleteArea(propertyId: string, areaId: string): Promise<void> {
    return apiFetch<void>(
        `${baseURL}/property/${propertyId}/area/${areaId}/delete`,
        {
            method: "DELETE",
        }
    );
}
