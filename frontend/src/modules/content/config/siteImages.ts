export const siteImages = {
    hero: 'Startsidans toppbild',
    landscape: 'Om oss – den stora bilden',
    woodland: 'Om oss – den lilla bilden',
    office: 'Ekonomi – inledning',
    receipts: 'Ekonomi – löpande bokföring',
    meeting: 'Ekonomi – så kommer vi igång',
    propertyMeeting: 'Fastigheter – bilden inför kontakt',
};

export type ImageSlot = keyof typeof siteImages;

export type ImageDraft = Partial<Record<ImageSlot, { file: File; url: string } | null>>;

export type PublishedImages = Partial<Record<ImageSlot, {
    thumb: string;
    medium: string;
    large: string;
}>>;
