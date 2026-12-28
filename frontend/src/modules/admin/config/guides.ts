import { captionLimitLabel } from '@/modules/property/details/config/caption';

export const guides = {
    overview: {
        title: 'Kom igång i admin',
        intro: 'Här sköter du annonserna och texterna på webbplatsen.',
        steps: [
            'Under Fastighetsöversikt kan du skapa en annons eller ändra en befintlig.',
            'Välj Texter och bilder i menyn för att ändra hur du presenterar dina tjänster.',
            'Tryck på ett i vid en rubrik för att få hjälp med just den delen.',
        ],
    },

    statistics: {
        title: 'Läs statistiken',
        intro: 'Siffrorna visar hur besökarna använder webbplatsen.',
        steps: [
            'Välj en period. Månad visar till exempel de senaste 30 dagarna.',
            'Antal besök räknar sidladdningar. Samma person kan alltså räknas flera gånger.',
            'Jämför klick på fastigheter och bilder med föregående period. Ett plustecken betyder att klicken har ökat.',
        ],
    },

    properties: {
        title: 'Hantera fastigheter',
        intro: 'Listan innehåller både publicerade och dolda annonser.',
        steps: [
            'Välj Ny fastighet för att börja med en tom annons.',
            'Klicka på titeln eller Redigera för att fortsätta med en befintlig fastighet.',
            'Titta efter ögat och texten Publicerad för att se vilka annonser besökare kan öppna.',
        ],
    },

    activity: {
        title: 'Följ senaste aktivitet',
        intro: 'Här ser du vad som nyligen har hänt med dina annonser.',
        steps: [
            'Läs den översta raden för att se den senaste händelsen.',
            'Kontrollera vad som hände och när. En uppladdad bild betyder till exempel inte att annonsen har publicerats.',
            'Öppna fastigheten i översikten om du vill ändra något.',
        ],
    },

    texts: {
        title: 'Redigera texter och bilder',
        intro: 'I redigeringsläget ser du dina ändringar direkt. Besökarna ser dem först när du publicerar.',
        steps: [
            'Välj sida i menyn. Klicka på en rubrik eller text och skriv i fältet som öppnas längst ner.',
            'Klicka på ett foto och välj en ny bild från datorn. Med Ångra går du tillbaka till den publicerade bilden.',
            'Välj Klar och sedan Förhandsvisa för att se sidan utan redigeringsverktyg.',
            'Välj Spara och publicera för att visa alla ändringar på samtliga sidor.',
        ],
        tip: 'Textlista innehåller även texter för filter och annonser. Foton för en enskild fastighet byter du i annonsen under Översikt.',
    },

    create: {
        title: 'Skapa en fastighetsannons',
        intro: 'Du kan börja med en titel och göra klart resten senare.',
        steps: [
            'Fyll i grundinformationen och låt Publicering stå på Dold medan du arbetar.',
            'Fyll i adressen och lägg till foton och dokument. Under Kartbilder kan du skapa kartor med fastighetsgränser och läge.',
            'Välj Skapa fastighet högst upp. Öppna den sedan via Redigera i översikten.',
        ],
        tip: 'Vill du publicera direkt? Välj Publicerad innan du skapar fastigheten.',
    },

    edit: {
        title: 'Ändra en annons',
        intro: 'En publicerad annons visar de nya uppgifterna så snart du sparar.',
        steps: [
            'Ändra de uppgifter som behövs. Kontrollera även synlighet och försäljningsstatus.',
            'Vill du lägga till kartor? Under Kartbilder kan du skapa tre bilder med hjälp av fastighetsbeteckningen.',
            'Välj Spara ändringar högst upp och vänta på bekräftelsen.',
            'Kontrollera i översikten att annonsen har rätt status och synlighet.',
        ],
        tip: 'Vill du bara ta bort annonsen från hemsidan? Välj Dold och spara. Radera fastighet tar bort annonsen permanent.',
    },

    remove: {
        title: 'Dölja eller radera?',
        intro: 'Om du vill kunna återanvända annonsen finns det två sätt att behålla den.',
        steps: [
            'För att pausa annonsen, välj Avbryt. Under Synlighet på hemsidan väljer du Dold och sparar.',
            'Vill du visa att affären är klar? Välj Avbryt, ändra försäljningsstatus till Såld och spara.',
            'Välj Radera fastighet bara om du vill ta bort annonsen permanent. Spara först egna kopior av bilder och dokument du vill behålla.',
        ],
    },

    details: {
        title: 'Fyll i grundinformationen',
        intro: 'Uppgifterna blir rubrik, fakta och beskrivning i annonsen.',
        steps: [
            'Skriv en tydlig titel, till exempel ”Skogsgård i Månsarp”.',
            'Ange priset i hela kronor, till exempel 3 500 000, och arealen i hektar, till exempel 12,5.',
            `Beskriv läget och vad som ingår i köpet. Du kan skriva upp till ${captionLimitLabel} tecken.`,
        ],
        tip: 'För att publicera direkt eller senare behöver du fylla i titel, pris, areal och beskrivning.',
    },

    visibility: {
        title: 'Välj när annonsen ska synas',
        intro: 'Inställningen styr om besökare kan se fastigheten.',
        steps: [
            'Välj Dold för att arbeta i lugn och ro eller pausa en befintlig annons.',
            'Välj Publicerad för att visa annonsen direkt när du sparar.',
            'Välj Publicera vid valt datum för att vänta till en viss dag och tid. Ange tiden och spara fastigheten.',
        ],
        tip: 'Byt tillbaka till Dold och spara om du vill avbryta en planerad publicering.',
    },

    status: {
        title: 'Visa var affären står',
        intro: 'Försäljningsstatusen avgör var en publicerad fastighet hamnar i listan.',
        steps: [
            'Välj Kommande inför försäljningen. Till salu, Budgivning och Reserverad visas under Till salu.',
            'Välj Såld när affären är klar. Annonsen visas då under Sålda om den är publicerad.',
            'För ett planerat byte, kryssa i Ändra status automatiskt senare. Välj ny status, datum och tid och spara.',
        ],
    },

    documents: {
        title: 'Bifoga PDF-dokument',
        intro: 'Besökare kan öppna dokumenten i den publicerade annonsen.',
        steps: [
            'Välj Lägg till dokument och markera en eller flera PDF-filer.',
            'Ge varje fil ett tydligt namn, till exempel ”Prospekt” eller ”Skogsbruksplan”.',
            'Kontrollera att dokumenten får delas offentligt och spara fastigheten.',
        ],
    },

    address: {
        title: 'Ange fastighetens adress',
        intro: 'Fyll i de uppgifter du vill visa i annonsen.',
        steps: [
            'Skriv in adress, postnummer, ort och kommun. Lämna fält tomma om uppgifter saknas.',
            'Spara fastigheten för att spara adressen.',
        ],
    },

    mapImages: {
        title: 'Skapa kartbilder',
        intro: 'Här kan du lägga till kartor i både nya och befintliga annonser.',
        steps: [
            'Skriv kommun och fastighetsbeteckning, till exempel Jönköping Månsarps-Boeryd 1:24.',
            'Välj Skapa kartbilder och vänta tills bilderna visas.',
            'Kontrollera att alla skiften syns under Fastighetsgränser. Klicka i rätt turkost område om du vill flytta nålen.',
            'Titta på Närområde och Översikt. När nålen sitter rätt väljer du Lägg till tre kartbilder.',
            'Välj Skapa fastighet eller Spara ändringar högst upp på sidan.',
        ],
        tip: 'Kartbilderna hamnar sist under Bilder. Där kan du ändra ordningen eller ta bort en bild.',
    },

    images: {
        title: 'Välj och ordna bilder',
        intro: 'Omslagsbilden är den första bilden som besökaren ser i fastighetslistan.',
        steps: [
            'Välj Lägg till bilder eller dra in filerna. Använd JPG, PNG eller WebP.',
            'Kartor som du lagt till under Kartbilder visas sist bland bilderna.',
            'Dra bilderna i önskad ordning. Välj Omslagsbild på den bild du vill visa i listan.',
            'Spara fastigheten. På sparade bilder kan du sedan välja Redigera för att ändra bildtext och färger.',
        ],
        tip: 'Varje bild får vara högst 20 MB och högst 6 000 pixlar bred eller hög.',
    },

    imageEdit: {
        title: 'Redigera en bild',
        intro: 'Här ändrar du en bild i taget.',
        steps: [
            'Skriv en kort beskrivning och en alternativ text som berättar vad bilden visar för den som använder skärmläsare.',
            'Justera ljusstyrka, kontrast och färgmättnad. Följ resultatet i förhandsvisningen.',
            'Välj Spara bild för att spara direkt, eller Ångra ändringar för att återställa värdena i fönstret.',
        ],
        tip: 'Bildordning och val av omslagsbild sparas separat när du sparar fastigheten.',
    },

    map: {
        title: 'Visa fastigheten på kartan',
        intro: 'Kartan hjälper besökare att hitta fastigheten och se vilka områden som ingår.',
        steps: [
            'Öppna kartan och sök efter en adress eller sätt ut huvudpositionen själv.',
            'Rita ett eller flera områden. Markera gärna en intressant plats, till exempel en infart, med en flagga.',
            'Stäng kartan och spara fastigheten. På en befintlig annons kan du även välja Spara karta för att bara spara kartuppgifterna.',
        ],
    },

    navigate: {
        title: 'Använd kartverktygen',
        intro: 'Dra i kartan för att flytta den och använd plus och minus för att zooma.',
        steps: [
            'Välj ett verktyg högst upp. Den här hjälpknappen visar då en guide till just det verktyget.',
            'Välj Avsluta verktyg när du är klar och vill flytta runt på kartan igen.',
            'Öppna Adress, områdesnamn och POI under kartan för att granska eller ändra namnen.',
        ],
        tip: 'Stäng behåller ändringarna i formuläret. Kom ihåg att spara fastigheten.',
    },

    search: {
        title: 'Hitta en adress',
        intro: 'När du väljer en träff fylls adressuppgifterna i och huvudpositionen flyttas.',
        steps: [
            'Skriv gatunamn och ort i sökfältet.',
            'Välj rätt träff i listan och kontrollera markeringen på kartan.',
            'Om markeringen hamnar fel kan du välja Huvudposition och klicka på rätt plats.',
        ],
    },

    marker: {
        title: 'Sätt huvudpositionen',
        intro: 'Huvudpositionen visar var fastigheten ligger. Du kan till exempel markera gårdsplanen.',
        steps: [
            'Zooma in tills du ser platsen tydligt.',
            'Klicka på platsen. Den nya positionen ersätter den gamla.',
            'Kontrollera adressen under kartan. Du kan också ta bort huvudpositionen där.',
        ],
    },

    polygon: {
        title: 'Rita ett område',
        intro: 'Ett område är en yta som du markerar med hörnpunkter på kartan.',
        steps: [
            'För ett extra skifte, välj Nytt område. Klicka sedan på minst tre olika punkter längs gränsen.',
            'Dra i hörnen för att justera gränsen. Ångra sista punkt tar bort det senaste hörnet.',
            'Välj Avsluta verktyg och skriv ett namn i flaggan, till exempel ”Norra skogen”.',
        ],
        tip: 'Kartans areal är ungefärlig. Den ändrar inte antalet hektar i grundinformationen.',
    },

    poi: {
        title: 'Markera en intressepunkt',
        intro: 'En POI är en flagga som visar en särskild plats, till exempel en brygga eller en infart.',
        steps: [
            'Klicka på platsen och skriv ett kort namn i flaggan.',
            'Dra flaggikonen om du vill flytta punkten.',
            'Öppna Adress, områdesnamn och POI under kartan för att lägga till en beskrivning.',
        ],
    },
};
