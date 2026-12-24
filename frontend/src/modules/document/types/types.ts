type DocumentType = "bid_form" | "prospect" | "property_map";

export type PendingDocument = {
      uiId: string;
      title: string;
      file: File;
};

export type DocumentItem = {
      propertyId: string;
      documentId: string;
      type: DocumentType | "document";
      title: string;
      url: string;
      originalName: string;
      mimeType: string;
      sizeBytes: number;
};
