export const propertyQueryKeys = {
    all: ['properties'] as const,
    byId: (propertyId: string) => ['property', propertyId] as const,
    publicById: (propertyId: string) => ['property', propertyId, 'public'] as const,
};
