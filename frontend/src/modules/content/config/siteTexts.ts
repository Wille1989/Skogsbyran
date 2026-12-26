export const sections = ['Startsida', 'Om oss', 'Ekonomi', 'Fastigheter', 'Sidfot och kontakt'] as const;

type Section = (typeof sections)[number];

function field(section: Section, label: string, limit: number, initial: string, group: string = section) {
    return { section, label, limit, initial, group };
}

function propertyGroup(group: string) {
    return (label: string, limit: number, initial: string) =>
        field('Fastigheter', label, limit, initial, group);
}

const listingField = propertyGroup('Filter och försäljningsstatus');
const factField = propertyGroup('Fastighetsfakta och beskrivning');
const mediaField = propertyGroup('Bilder och dokument');
const mapField = propertyGroup('Karta i annonsen');

export const siteFields = {
    homeTitle: field('Startsida', 'Huvudrubrik', 80, 'Redovisning och fastigheter'),

    homeIntro: field(
        'Startsida',
        'Inledning',
        240,
        'Hjälper dig med företagets bokföring och ger råd när du vill köpa eller sälja skog och mark.'
    ),

    breadcrumbHome: field('Startsida', 'Länk till startsidan i brödsmulorna', 22, 'Start'),

    accountingTitle: field('Startsida', 'Rubrik för ekonomi', 60, 'Bokföring och redovisning'),

    accountingIntro: field(
        'Startsida',
        'Presentation av ekonomitjänster',
        240,
        'Få hjälp med den löpande bokföringen och en tydlig bild av hur det går för ditt företag.'
    ),

    accountingLink: field('Startsida', 'Knapp till ekonomisidan', 40, 'Se ekonomitjänster'),

    propertyTitle: field('Startsida', 'Rubrik för fastigheter', 60, 'Fastigheter'),

    propertyIntro: field(
        'Startsida',
        'Presentation av fastigheter',
        240,
        'Här hittar du skogs- och lantbruksfastigheter till salu i södra Sverige.'
    ),

    propertyLink: field('Startsida', 'Länk till fastighetssidan', 40, 'Se fastigheter'),

    propertyNav: field('Fastigheter', 'Namn i meny och brödsmulor', 20, 'Fastigheter'),
    listingTitle: field('Fastigheter', 'Huvudrubrik', 100, 'Fastigheter till salu'),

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

    propertyContact: field('Fastigheter', 'Rubrik vid kontaktformuläret', 60, 'Kontakta mig'),

    filterAvailable: listingField('Filter för aktuella fastigheter', 24, 'Till salu'),
    filterUpcoming: listingField('Filter för kommande fastigheter', 24, 'Kommande'),
    filterSold: listingField('Filter för sålda fastigheter', 24, 'Sålda'),
    statusAvailable: listingField('Status vid försäljning', 32, 'Till salu'),
    statusUpcoming: listingField('Status inför försäljning', 32, 'Kommande'),
    statusBidding: listingField('Status under budgivning', 32, 'Budgivning pågår'),
    statusReserved: listingField('Status när fastigheten är reserverad', 32, 'Reserverad'),
    statusSold: listingField('Status efter försäljning', 32, 'Förmedlad'),

    factsHeading: factField('Rubrik för fakta', 80, 'Fastighetsfakta'),
    factPrice: factField('Pris', 32, 'Pris'),
    factSize: factField('Areal', 32, 'Areal'),
    factAddress: factField('Adress', 32, 'Adress'),
    factPostOffice: factField('Postort', 32, 'Postort'),
    factMunicipality: factField('Kommun', 32, 'Kommun'),
    factCity: factField('Ort', 32, 'Ort'),
    factStatus: factField('Status', 32, 'Status'),
    descriptionHeading: factField('Rubrik för beskrivning', 80, 'Om fastigheten'),
    noDescription: factField(
        'När beskrivning saknas',
        200,
        'Det finns ingen beskrivning av fastigheten ännu.'
    ),

    noCardImage: mediaField('När bilden i listan saknas', 60, 'Bild saknas'),
    noPropertyImages: mediaField(
        'När bilder i annonsen saknas',
        200,
        'Det finns inga bilder för fastigheten ännu.'
    ),

    galleryTitle: mediaField('Bildgalleriets rubrik', 60, 'Fastighetsbilder'),
    galleryOpen: mediaField('Knapp till bildgalleriet', 40, 'Visa alla bilder'),
    documentsTitle: mediaField('Rubrik för dokument', 80, 'Dokument'),
    documentsIntro: mediaField(
        'Text ovanför dokumenten',
        400,
        'Underlag för fastigheten. Öppna en PDF i en ny flik eller ladda ner den.'
    ),

    documentOpen: mediaField('Knapp för att öppna PDF', 30, 'Öppna PDF'),
    documentDownload: mediaField('Knapp för att ladda ner', 30, 'Ladda ner'),

    mapTitle: mapField('Rubrik för karta', 80, 'Läge & karta'),
    noMap: mapField('När karta saknas', 200, 'Ingen kartdata har sparats för fastigheten.'),
    mapNotice: mapField(
        'Information om externa kartleverantörer och IP-adress',
        400,
        'När du visar kartan hämtas kartbilder från externa leverantörer som då får din IP-adress och ser vilket område du tittar på.'
    ),

    mapOpen: mapField('Knapp för att visa kartan', 40, 'Visa karta'),
    mapArea: mapField('Filter för områden', 24, 'Område'),
    mapPoints: mapField('Filter för intressepunkter', 24, 'POI'),
    mapAll: mapField('Filter för hela kartan', 24, 'Allt'),

    accountingNav: field('Ekonomi', 'Namn i meny och brödsmulor', 20, 'Redovisning'),

    serviceTitle: field('Ekonomi', 'Huvudrubrik', 100, 'Bokföring och redovisning'),

    serviceIntro: field(
        'Ekonomi',
        'Inledning',
        600,
        'Vill du lägga mer tid på ditt företag och mindre på att hålla ordning på kvitton och fakturor? Jag hjälper dig med bokföringen, oavsett om du driver ett skogsbruk, ett lantbruk eller ett annat mindre företag.'
    ),

    bookkeepingTitle: field('Ekonomi', 'Första rubriken', 80, 'Löpande bokföring'),

    bookkeepingBody: field(
        'Ekonomi',
        'Beskrivning av tjänsten',
        800,
        'Jag bokför dina inkomster och utgifter och stämmer av dem mot kontot. Vi går igenom siffrorna tillsammans så att du kan följa företagets resultat.'
    ),

    startTitle: field('Ekonomi', 'Andra rubriken', 80, 'Så kommer vi igång'),

    startBody: field(
        'Ekonomi',
        'Så går det till',
        800,
        'Berätta hur du sköter bokföringen i dag och vad du vill ha hjälp med. Tillsammans bestämmer vi vad du gör själv, vad jag tar hand om och hur du lämnar dina underlag.'
    ),

    accountingInvitation: field(
        'Ekonomi',
        'Text vid pilen till kontaktformuläret',
        100,
        'Välkommen att höra av dig!'
    ),

    accountingContact: field('Ekonomi', 'Rubrik vid kontaktformuläret', 60, 'Kontakta mig'),

    aboutNav: field('Om oss', 'Namn i menyn', 20, 'Om oss'),
    aboutEyebrow: field('Om oss', 'Liten rubrik ovanför presentationen', 60, 'Om Skogsbyrån'),

    aboutTitle: field('Om oss', 'Huvudrubrik', 100, 'Skogsbyrån i Jönköping'),

    aboutBody: field(
        'Om oss',
        'Presentation av byrån',
        5000,
        'Jag driver Skogsbyrån i Månsarp utanför Jönköping. Jag hjälper företagare, jordbrukare och skogsägare med bokföring, rådgivning och fastighetsförmedling.\n\nMed mer än 30 års erfarenhet av rådgivning och förmedling hjälper jag dig genom hela fastighetsaffären. Det kan gälla skogsmark, åkermark eller en större fastighet med både skog och jordbruk.\n\nSkogsbyrån är oberoende av organisationer, banker och andra aktörer. Jag utgår från dina intressen och vad som passar din situation bäst.\n\nVälkommen att höra av dig!'
    ),

    photoNote: field('Om oss', 'Text på den lilla skogsbilden', 60, 'Skog, mark och möjligheter.'),
    homeContact: field('Om oss', 'Rubrik vid kontaktformuläret på startsidan', 60, 'Kontakta mig'),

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
