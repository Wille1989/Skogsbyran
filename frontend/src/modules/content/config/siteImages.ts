export const siteImages = {
    hero: 'Startsidans toppbild',
    landscape: 'Om oss – den stora bilden',
    woodland: 'Om oss – den lilla bilden',
    office: 'Tjänster – inledning',
    receipts: 'Tjänster – löpande bokföring',
    homestead: 'Tjänster – generationsväxling',
    meeting: 'Tjänster – familjerätt och bouppteckningar',
    estate: 'Tjänster – fastighetsaffärer',
    forest: 'Tjänster – fastighetsrätt',
    pasture: 'Tjänster – EU-stöd för jordbruket',
    propertyMeeting: 'Fastigheter – bilden inför kontakt',
};

export type ImageSlot = keyof typeof siteImages;

export type ImageDraft = Partial<Record<ImageSlot, { file: File; url: string } | null>>;

export type PublishedImages = Partial<Record<ImageSlot, {
    thumb: string;
    medium: string;
    large: string;
}>>;
