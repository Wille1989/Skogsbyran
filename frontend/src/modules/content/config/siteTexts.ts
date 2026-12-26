import { interactiveMaps } from '@/modules/location/config/interactiveMaps';

export const sections = ['Startsida', 'Om oss', 'Tjänster', 'Fastigheter', 'Sidfot och kontakt'] as const;

type Section = (typeof sections)[number];

function field(section: Section, label: string, limit: number, initial: string, group: string = section) {
    return { section, label, limit, initial, group };
}

function propertyGroup(group: string) {
    return (label: string, limit: number, initial: string) =>
        field('Fastigheter', label, limit, initial, group);
}

function serviceName(name: string) {
    return field('Tjänster', name, 60, name, 'Tjänsteöversikt');
}

const listingField = propertyGroup('Filter och försäljningsstatus');
const factField = propertyGroup('Fastighetsfakta och beskrivning');
const mediaField = propertyGroup('Bilder och dokument');
const mapGroup = 'Karta i annonsen';
const mapField = propertyGroup(mapGroup);

export const siteFields = {
    homeTitle: field('Startsida', 'Huvudrubrik', 80, 'Bokföring, rådgivning och fastigheter'),

    homeIntro: field(
        'Startsida',
        'Inledning',
        240,
        'Jag hjälper dig med allt från den löpande bokföringen till att värdera, sälja eller lämna över gården till nästa generation.'
    ),

    breadcrumbHome: field('Startsida', 'Länk till startsidan i brödsmulorna', 22, 'Start'),

    accountingTitle: field('Startsida', 'Rubrik för tjänster', 60, 'Våra tjänster'),

    accountingIntro: field(
        'Startsida',
        'Presentation av tjänster',
        240,
        'Få hjälp med bokföring, deklarationer, generationsskiften och frågor om fastigheter och EU-stöd.'
    ),

    accountingLink: field('Startsida', 'Knapp till tjänstesidan', 40, 'Se alla tjänster'),

    propertyTitle: field('Startsida', 'Rubrik för fastigheter', 60, 'Fastigheter till salu'),

    propertyIntro: field(
        'Startsida',
        'Presentation av fastigheter',
        240,
        'Här hittar du skogs- och lantbruksfastigheter till salu i södra Sverige.'
    ),

    propertyLink: field('Startsida', 'Länk till fastighetssidan', 40, 'Se fastigheter'),

    propertyNav: field('Fastigheter', 'Namn i meny och brödsmulor', 24, 'Fastigheter till salu'),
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

    accountingNav: field('Tjänster', 'Namn i meny och brödsmulor', 20, 'Tjänster'),

    serviceTitle: field('Tjänster', 'Huvudrubrik', 100, 'Våra tjänster'),

    serviceIntro: field(
        'Tjänster',
        'Inledning',
        600,
        'Jag hjälper dig med bokföringen i vardagen och med större beslut om företaget, gården och skogen.'
    ),

    financeService: serviceName('Företagsekonomi'),
    taxService: serviceName('Deklarationer'),
    successionService: serviceName('Generationsväxling'),
    familyService: serviceName('Familjerätt'),
    probateService: serviceName('Bouppteckningar'),
    transferService: serviceName('Fastighetsöverlåtelser'),
    valuationService: serviceName('Värdering av fastigheter'),
    propertyLawService: serviceName('Fastighetsrätt'),
    compensationService: serviceName('Intrång och skadereglering'),
    farmingService: serviceName('EU-stöd för jordbruket'),

    bookkeepingTitle: field('Tjänster', 'Rubrik för bokföring', 80, 'Bokföring och företagsekonomi'),

    bookkeepingBody: field(
        'Tjänster',
        'Text om bokföring och deklarationer',
        800,
        'Jag sköter din löpande bokföring och stämmer av kontona. När det är dags att deklarera går vi igenom underlagen och jag hjälper dig med deklarationen.\n\nFunderar du på att köpa en maskin eller bygga ut? Vi räknar på hur investeringen skulle påverka företagets ekonomi.'
    ),

    successionTitle: field('Tjänster', 'Rubrik för generationsväxling', 80, 'Generationsväxling'),

    successionBody: field(
        'Tjänster',
        'Text om generationsväxling',
        800,
        'Ska nästa generation ta över gården? Vi börjar med att prata om vad ni i familjen vill, vem som ska ta över och när. Jag hjälper er att gå igenom gårdens ekonomi och planera överlåtelsen så att både den som lämnar över och den som tar vid vet vad den innebär.'
    ),

    familyTitle: field('Tjänster', 'Rubrik för familjerätt', 80, 'Familjerätt och bouppteckningar'),

    familyBody: field(
        'Tjänster',
        'Text om familjerätt och bouppteckningar',
        800,
        'Jag ger råd i familjerättsliga frågor, till exempel när flera i familjen äger en fastighet tillsammans.\n\nEfter ett dödsfall hjälper jag er med bouppteckningen. Vi går igenom vilka handlingar som behövs och sammanställer dödsboets tillgångar och skulder.'
    ),

    landTitle: field('Tjänster', 'Rubrik för fastighetsaffärer', 80, 'Fastighetsaffärer'),

    landBody: field(
        'Tjänster',
        'Text om värdering och fastighetsöverlåtelser',
        800,
        'Vad är gården värd? Jag värderar skogs- och lantbruksfastigheter och går igenom hur skog, mark och byggnader påverkar värdet.\n\nJag hjälper dig också med fastighetsöverlåtelser, både när du säljer till en ny ägare och när fastigheten ska stanna inom familjen.'
    ),

    propertyLawTitle: field('Tjänster', 'Rubrik för fastighetsrätt', 80, 'Fastighetsrätt'),

    propertyLawBody: field(
        'Tjänster',
        'Text om fastighetsrätt, intrång och skadereglering',
        800,
        'Ska en väg byggas eller en ledning dras över din mark? Jag hjälper dig att förstå vad intrånget innebär för din fastighet och hur det påverkar din möjlighet att bruka marken.\n\nJag ger också råd om skadereglering. Vi går igenom vilka skador som har uppstått och underlaget för ersättningen.'
    ),

    farmingTitle: field('Tjänster', 'Rubrik för EU-stöd', 80, 'EU-stöd för jordbruket'),

    farmingBody: field(
        'Tjänster',
        'Text om EU-stöd',
        800,
        'Vilka EU-stöd kan vara aktuella för din gård? Vi går igenom hur du använder din åker- och betesmark och vilka villkor du behöver ta hänsyn till när du söker stöd.'
    ),

    startTitle: field('Tjänster', 'Rubrik inför kontakt', 80, 'Så kommer vi igång'),

    startBody: field(
        'Tjänster',
        'Så går det till',
        800,
        'Berätta kort i formuläret nedan vad du vill ha hjälp med. Jag hör av mig så att vi kan prata igenom din situation och bestämma nästa steg tillsammans.'
    ),

    accountingInvitation: field(
        'Tjänster',
        'Text vid pilen till kontaktformuläret',
        100,
        'Välkommen att höra av dig!'
    ),

    accountingContact: field('Tjänster', 'Rubrik vid kontaktformuläret', 60, 'Kontakta mig'),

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
        'Bokföring, rådgivning och fastigheter'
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

export const siteTextKeys = (Object.keys(siteFields) as TextKey[]).filter(
    (key) => interactiveMaps || siteFields[key].group !== mapGroup
);
