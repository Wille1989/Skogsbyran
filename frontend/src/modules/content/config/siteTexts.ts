export const sections = ['Startsida', 'Redovisning', 'Fastigheter', 'Om Skogsbyrån', 'Sidfot och kontakt'] as const;

type Section = (typeof sections)[number];

function field(section: Section, label: string, limit: number, initial: string) {
    return { section, label, limit, initial };
}

export const siteFields = {
    homeEyebrow: field('Startsida', 'Liten rubrik på bilden', 60, 'Skogsbyrån i Jönköping'),
    homeTitle: field('Startsida', 'Huvudrubrik', 80, 'Redovisning och fastigheter'),

    homeIntro: field(
        'Startsida',
        'Inledning',
        240,
        'Hjälper dig med företagets bokföring och ger råd när du vill köpa eller sälja skog och mark.'
    ),

    accountingTitle: field('Startsida', 'Rubrik för ekonomi', 60, 'Bokföring och redovisning'),

    accountingIntro: field(
        'Startsida',
        'Presentation av ekonomitjänster',
        240,
        'Få hjälp med den löpande bokföringen och en tydlig bild av hur det går för ditt företag.'
    ),

    propertyTitle: field('Startsida', 'Rubrik för fastigheter', 60, 'Fastigheter'),

    propertyIntro: field(
        'Startsida',
        'Presentation av fastigheter',
        240,
        'Här hittar du skogs- och lantbruksfastigheter till salu i södra Sverige.'
    ),

    listingIntro: field(
        'Fastigheter',
        'Inledning',
        600,
        'Jag förmedlar skogs- och lantbruksfastigheter i södra Sverige. Här kan du se vad som är till salu just nu, vilka fastigheter som är på väg ut och vad jag har förmedlat tidigare.'
    ),

    emptyListing: field(
        'Fastigheter',
        'När det saknas fastigheter',
        240,
        'Här hittar du nya fastigheter när de kommer ut till försäljning.'
    ),

    buyerTitle: field('Fastigheter', 'Rubrik för köpare', 80, 'För dig som vill köpa'),

    buyerBody: field(
        'Fastigheter',
        'Text för köpare',
        800,
        'Letar du efter din första skogsfastighet eller vill du utöka gården med mer åkermark? Berätta gärna vilket område du är intresserad av och hur du vill använda marken. Om du har hittat en fastighet här på sidan kan vi gå igenom kartan och underlaget tillsammans.'
    ),

    sellerTitle: field('Fastigheter', 'Rubrik för säljare', 80, 'För dig som vill sälja'),

    sellerBody: field(
        'Fastigheter',
        'Text för säljare',
        800,
        'En försäljning börjar ofta med några frågor. Ska hela gården säljas eller bara en del av marken? När passar det att lämna över? Vi går igenom dina önskemål och vilka uppgifter om skog, mark och byggnader som är viktiga för en köpare.'
    ),

    teaserTitle: field('Fastigheter', 'Rubrik inför kontakt', 100, 'Ska vi prata om din fastighetsaffär?'),

    teaserBody: field(
        'Fastigheter',
        'Inbjudan till kontakt',
        1200,
        'Jag utgår från Månsarp utanför Jönköping. Du har kontakt med mig från första samtalet och genom hela affären. Skriv gärna några rader om vad du funderar på.'
    ),

    photoNote: field('Om Skogsbyrån', 'Text på den lilla skogsbilden', 60, 'Skog, mark och möjligheter.'),
    serviceTitle: field('Redovisning', 'Huvudrubrik', 100, 'Bokföring och redovisning'),

    serviceIntro: field(
        'Redovisning',
        'Inledning',
        600,
        'Vill du lägga mer tid på ditt företag och mindre på att hålla ordning på kvitton och fakturor? Jag hjälper dig med bokföringen, oavsett om du driver ett skogsbruk, ett lantbruk eller ett annat mindre företag.'
    ),

    bookkeepingTitle: field('Redovisning', 'Första rubriken', 80, 'Löpande bokföring'),

    bookkeepingBody: field(
        'Redovisning',
        'Beskrivning av tjänsten',
        800,
        'Jag bokför dina inkomster och utgifter och stämmer av dem mot kontot. Vi går igenom siffrorna tillsammans så att du kan följa företagets resultat.'
    ),

    startTitle: field('Redovisning', 'Andra rubriken', 80, 'Så kommer vi igång'),

    startBody: field(
        'Redovisning',
        'Så går det till',
        800,
        'Berätta hur du sköter bokföringen i dag och vad du vill ha hjälp med. Tillsammans bestämmer vi vad du gör själv, vad jag tar hand om och hur du lämnar dina underlag.'
    ),

    aboutTitle: field('Om Skogsbyrån', 'Huvudrubrik', 100, 'Skogsbyrån i Jönköping'),

    aboutBody: field(
        'Om Skogsbyrån',
        'Presentation av byrån',
        5000,
        'Jag driver Skogsbyrån i Månsarp utanför Jönköping. Jag hjälper företagare, jordbrukare och skogsägare med bokföring, rådgivning och fastighetsförmedling.\n\nMed mer än 30 års erfarenhet av rådgivning och förmedling hjälper jag dig genom hela fastighetsaffären. Det kan gälla skogsmark, åkermark eller en större fastighet med både skog och jordbruk.\n\nSkogsbyrån är oberoende av organisationer, banker och andra aktörer. Jag utgår från dina intressen och vad som passar din situation bäst.\n\nVälkommen att höra av dig!'
    ),

    contactTitle: field(
        'Sidfot och kontakt',
        'Rubrik för tjänster i sidfoten',
        60,
        'Redovisning och fastigheter'
    ),

    footerAccounting: field(
        'Sidfot och kontakt',
        'Sidfot vid bokföringssymbolen',
        60,
        'Bokföring och redovisning'
    ),

    footerPersonal: field('Sidfot och kontakt', 'Sidfot vid hjärtat', 60, 'Personlig kontakt'),
    footerAdvice: field('Sidfot och kontakt', 'Sidfot vid skölden', 60, 'Oberoende rådgivning'),
    footerProperty: field('Sidfot och kontakt', 'Sidfot vid plantan', 60, 'Trygga fastighetsaffärer'),
};

export type TextKey = keyof typeof siteFields;

export type SiteTexts = Partial<Record<TextKey, string>>;

export const siteTextKeys = Object.keys(siteFields) as TextKey[];
