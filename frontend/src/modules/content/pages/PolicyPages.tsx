import { interactiveMaps } from '@/modules/location/config/interactiveMaps';
import { Link } from 'react-router-dom';

import { Breadcrumbs } from '@/shared/components/Breadcrumbs';
import { business } from '@/shared/seo';

import './PolicyPages.css';

export function PrivacyPage() {
    return (
        <article className="policy-page">
            <Breadcrumbs current="Integritetspolicy" />

            <h1>Integritetspolicy</h1>

            <p>
                {business.name} ansvarar för hur dina personuppgifter behandlas på den här webbplatsen.
                Har du frågor eller vill du använda dina rättigheter kan du skriva till{' '}
                <a href={`mailto:${business.email}`}>{business.email}</a> eller till
                Skogsbyrån, Tranhult 11, 562 91 Månsarp.
            </p>

            <h2>När du hör av dig</h2>

            <p>
                För att jag ska kunna svara behöver jag ditt namn, ditt meddelande och en e-postadress
                eller ett telefonnummer. Jag får också veta vilket formulär du använde. Undvik att skriva
                personnummer, kontouppgifter eller känsliga uppgifter i formuläret.
            </p>

            <p>
                Om du själv vill ingå ett avtal med mig behandlar jag de uppgifter som behövs för att
                förbereda avtalet på din begäran. För övriga frågor är grunden mitt berättigade intresse
                av att besvara och följa upp förfrågningar.
            </p>

            <h2>Vart går meddelandet?</h2>

            <p>
                Formuläret skickar ett mejl till Skogsbyrån via Resend. Webbplatsen sparar ingen kopia
                av meddelandet i sin databas. I inkorgen behövs korrespondensen medan frågan hanteras
                och så länge en uppföljning är aktuell. Om det blir ett uppdrag kan uppgifter behövas
                längre för att utföra uppdraget eller uppfylla lagkrav.
            </p>

            <p>
                Resend lagrar mejl och loggar i USA. På abonnemangen Free, Pro och Scale är lagringstiden
                enligt Resend 30 dagar. Resend använder EU:s standardavtalsklausuler för överföringen.
                Läs mer om <a href="https://trust.resend.com/faq">Resends dataskydd</a> eller kontakta
                mig för information om skyddsåtgärderna.
            </p>

            <h2>Drift, säkerhet och statistik</h2>

            <p>
                När du använder webbplatsen hanterar driftleverantörerna tekniska uppgifter som IP-adress,
                tidpunkt och begärd sida för att visa sidan och upptäcka fel. För att motverka spam
                begränsar webbplatsen antalet formulärförsök per IP-adress under högst en timme per
                räknare. Grunden är mitt berättigade intresse av en fungerande och säker webbplats.
            </p>

            <p>
                Jag räknar sidladdningar, klick på fastigheter och klick på bilder för att förstå vilka
                annonser som väcker intresse. Statistiken innehåller händelsetyp, tidpunkt och i
                förekommande fall annonsens och bildens nummer. IP-adress, kontaktuppgifter och
                besökar-ID sparas inte i statistiktabellen. Läs mer om{' '}
                <Link to="/cookies">kakor och lokal lagring</Link>.
            </p>

            {interactiveMaps && (
                <>
                    <h2>När du öppnar en karta</h2>

                    <p>
                        Först när du väljer ”Visa karta” hämtas kartunderlaget från externa karttjänster.
                        Leverantören får då din IP-adress och kan se vilket kartområde du begär.
                        Standardkartan kommer från OpenFreeMap. Du kan läsa annonsen utan att öppna kartan.
                    </p>
                </>
            )}

            <h2>Dina rättigheter</h2>

            <p>
                Du kan begära tillgång till dina personuppgifter, rättelse, radering eller begränsning av
                behandlingen. Du kan invända mot behandling som bygger på berättigat intresse.
                I vissa fall har du också rätt att få ut uppgifter för att flytta dem till en annan aktör.
                Du kan lämna klagomål till <a href="https://www.imy.se/">Integritetsskyddsmyndigheten</a>.
            </p>
        </article>
    );
}

export function CookiesPage() {
    return (
        <article className="policy-page">
            <Breadcrumbs current="Kakor" />

            <h1>Kakor och lokal lagring</h1>

            <p>
                En kaka är en liten uppgift som sparas i din webbläsare. Du kan läsa sidorna, titta
                på fastigheter och använda kontaktformuläret utan att acceptera statistikkakor.
            </p>

            <h2>Statistik utan besökar-ID</h2>

            <p>
                Webbplatsen räknar laddningar av sidor samt klick på annonser och bilder. Räknaren
                använder inga kakor eller andra sparade besökar-ID:n. Om du laddar om sidan räknas
                det som en ny laddning. Siffrorna visar därför inte antalet unika personer.
            </p>

            <h2>Inloggning och säkerhet</h2>

            <p>
                Vid administratörsinloggning används en sessionskaka för att hålla administratören
                inloggad och en säkerhetskaka (XSRF-TOKEN) för att skydda mot förfalskade anrop.
                Standardinställningen för båda är två timmar efter senaste aktivitet i sessionen.
                De används inte för statistik.
            </p>

            <h2>Filer i webbläsaren</h2>

            <p>
                Webbläsaren kan spara exempelvis bilder och teckensnitt för att visa sidan snabbare.
                När webbplatsen startas som installerad app sparas även programfiler och ikoner i en
                särskild cache. Den byts vid uppdateringar och kan rensas i webbläsarens inställningar.
                Kontaktmeddelanden och svar från serverns API ingår inte i den cachen.
            </p>

            <h2>Dina val</h2>

            <p>
                Du kan radera webbplatsdata eller blockera kakor i webbläsaren. Läs mer om hur uppgifter behandlas i{' '}
                <Link to="/integritetspolicy">integritetspolicyn</Link>.
            </p>
        </article>
    );
}
