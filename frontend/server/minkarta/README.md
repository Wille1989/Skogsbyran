# Kartbilder i admin

Under **Bilder** i formuläret för en ny eller befintlig fastighet finns **Kartbilder från Min karta**. Ange hela beteckningen med kommun, till exempel Jönköping Månsarps-Boeryd 1:24. Kontrollera skiftena och den röda ringen i flygbilden. Klicka i ett turkost område för att byta punkt. Granska de båda översikterna. **Lägg till tre kartbilder** lägger bilderna sist i formuläret. De sparas med övriga bilder när fastigheten sparas.

## Drift

POST /api/map-images går till en separat Vercel-funktion. Laravel kontrollerar session, CSRF, adminbehörighet, anropsgräns och beteckning via POST /admin/map-images/authorize. Först efter godkänd kontroll öppnar funktionen Min karta i en separat Chromium-session. Inga inloggningsuppgifter skickas till karttjänsten. Render kör ingen webbläsare.

Admin jämför flygbilder med och utan markering lokalt. Förhandsvisningen sparar ingenting på servern. En körning per funktionsinstans åt gången. Vercels funktion har 120 sekunders tidsgräns.

För lokal körning används npm ci i frontend, Chrome och de ordinarie utvecklingsservrarna. Vite laddar samma funktion via mellanprogrammet local-map-images. Vid annan lokal Laravel-adress anges VITE_BACKEND_URL i processmiljön.

## Kontroller och begränsningar

- Min karta kan öppna en ensam, ungefärlig träff direkt. Därför utelämnas sista siffran i sökningen och hela beteckningen jämförs med synliga resultat. Om listan uteblir eller det inte går att hitta en exakt träff på sex resultatsidor avbryts körningen. Även en giltig beteckning kan då behöva hanteras manuellt.
- Två bilder med och utan turkos fyllning används för att hitta ett förslag inne i ett markerat område. Förslaget kan hamna på ett annat skifte än det avsedda. Skalan kontrolleras efter zoomning och översikterna visar ungefärligt läge. Kartan kan ändras av Lantmäteriet. Kontrollera att bilderna är kompletta före användning.
- [Lantmäteriets publiceringsvillkor](https://www.lantmateriet.se/minkarta) beskriver källangivelse och [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Gränserna är vägledande. Villkoren för automatiserad hämtning behöver stämmas av med Lantmäteriet.
