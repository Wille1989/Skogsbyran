import { baseURL } from "@/shared/config/baseURL.ts";
import { apiFetch } from "@/shared/api/apiFetch.ts";
import type { DocumentItem } from "../types/types.ts";

export async function downloadDocument(url: string): Promise<Blob> {
    const response = await fetch(url, { credentials: "omit" });
    if (!response.ok) throw new Error("Document download failed");
    return response.blob();
}

export function uploadDocument(propertyId: string, file: File, title: string): Promise<DocumentItem> {
    const formData = new FormData();
    formData.append("document", file);
    if (title) formData.append("title", title);

    return apiFetch<DocumentItem>(`${baseURL}/property/${propertyId}/documents`, {
        method: "POST",
        body: formData,
    });
}

export function deleteDocument(propertyId: string, documentId: string): Promise<void> {
    return apiFetch<void>(`${baseURL}/property/${propertyId}/documents/${documentId}`,
        {
            method: "DELETE",
        }
    );
}

export function updateDocumentTitle(propertyId: string, documentId: string, title: string): Promise<DocumentItem> {
    return apiFetch<DocumentItem>(`${baseURL}/property/${propertyId}/documents/${documentId}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ title }),
        }
    );
}
