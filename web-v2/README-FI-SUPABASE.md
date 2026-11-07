# ClientFlow V2 – suomenkielinen Supabase-esittely

Tämä versio korvaa paikallisen localStorage-tallennuksen Supabase-tietokannalla ja muuttaa kaikki asiakkaalle ja omistajalle näkyvät tekstit suomeksi. Käyttöliittymän värit ja rakenne on säilytetty. **Vain kuvitteellisia tietoja varten, ei vielä julkiseen käyttöön.**

## Asennus

1. Varmista, että toimiva V2-versio on tallennettu GitHubiin.
2. Pysäytä Next.js (`Ctrl+C`). Ota varmuuskopio nykyisestä `web-v2`-kansiosta.
3. Pura ZIP-paketti repositorion juureen, jotta `web-v2/` yhdistyy olemassa olevaan kansioon. Varmista, ettei vanhoja käyttämättömiä `lib/storage.ts` / `lib/use-inquiries.ts` -tiedostoja jää; ne voidaan poistaa tai jättää käyttämättä (koodissa ei enää viitata niihin).
4. Luo tai päivitä **vain paikallinen** `web-v2/.env.local`. Lisää olemassa olevien julkisten arvojen ja omistajan UID:n lisäksi `SUPABASE_SECRET_KEY`, jonka löydät Supabasen projektin API Keys -asetuksista. Älä koskaan lähetä avainta kenellekään tai commitoi sitä.

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   CLIENTFLOW_OWNER_UID=OWNER_UUID
   SUPABASE_SECRET_KEY=sb_secret_...
   ```

   Aiemmin luomasi `public.inquiries`-taulu ja omistajan RLS-käytännöt säilyvät ennallaan. **Älä lisää anon-roolille SELECT- tai INSERT-oikeuksia.** Vain paikallinen palvelinreitti käyttää salaista avainta näytetietojen lisäämiseen. Avain ohittaa RLS:n, joten se on pidettävä ehdottomasti palvelinpuolella.
5. Vapaaehtoinen: suorita `web-v2/sql/01-esimerkkipyynnot.sql` **Supabase → SQL Editor** -sivulla. Se lisää 12 kuvitteellista, suomalaisilla nimillä varustettua esimerkkipyyntöä. Komennon voi suorittaa uudestaan, koska se tarkistaa esimerkkisähköpostiosoitteet.
6. Käynnistä PowerShellissä `web-v2`-kansiosta:

   ```powershell
   npm.cmd install
   npm.cmd run lint
   npm.cmd run build
   npm.cmd run dev
   ```

   Komennot ajetaan erikseen. Buildin onnistuminen ei vielä vahvista Supabase-yhteyttä; sen testaaminen vaatii paikallisen .env.local-tiedostosi.

## Testaaminen

1. Avaa `http://localhost:3000/` ja valitse **Pyydä tarjous**.
2. Syötä **kuvitteelliset** tiedot, esim. `Maija Mallikas`, `maija@example.com`, `040 000 0000`, Toyota Corolla ja palvelu **Sisäpuhdistus**. Oikeita sähköpostidomaineja ei hyväksytä.
3. Lähetä lomake. Varmista, että viesti kertoo tallennuksesta Supabaseen.
4. Avaa Supabasesta **Table Editor → public.inquiries** ja varmista, että uusi rivi ilmestyi.
5. Avaa `/login` ja kirjaudu sisään aiemmin määrittämälläsi omistajatilillä.
6. Avaa `/dashboard`, klikkaa tarvittaessa **Päivitä tiedot**, ja varmista, että uusi pyyntö näkyy.
7. Vaihda tilaksi **Otettu yhteyttä** ja päivitä selain. Tilan tulee säilyä.
8. Kokeile `/api/inquiries` uloskirjautuneena: sen tulee palauttaa HTTP 401, eikä henkilötietoja.
9. Varmista, että `/dashboard` vaatii edelleen omistajan kirjautumisen.

## Tärkeät tekniset ja tietoturvarajoitukset

- Tietokannan tilakoodit pysyvät englanniksi (`New`, `Contacted`, `Quoted`, `Won`, `Lost`) nykyisen SQL-rajoitteen vuoksi. Käyttöliittymä näyttää niistä suomenkieliset nimet.
- Lomakkeen `POST /api/inquiries` sallitaan **vain kehitystilassa** (`npm run dev`). Tuotantoversio vastaa HTTP 403, kunnes olet toteuttanut luotettavan, hajautetun nopeusrajoituksen, bottisuojauksen (esim. Turnstile), tietosuojaselosteen, säilytysajat ja asianmukaiset tietojenkäsittelyjärjestelyt.
- Kehitystilassa on kevyt, vain prosessimuistiin perustuva 5 pyyntöä / 15 min -rajoitus sekä honeypot-kenttä. Ne eivät riitä julkiseen tuotantokäyttöön.
- Supabasen palvelinpuolen `SUPABASE_SECRET_KEY` ohittaa RLS:n. Se on käytössä vain demopyynnön `insert`-toiminnossa; luku ja tilapäivitys tehdään omistajan RLS-oikeuksilla.
- Esimerkkisähköpostit ovat `example.com`, `example.org` tai `example.net` -domaineista, eivätkä ne lähettä sähköpostia. **Älä syötä oikeiden asiakkaiden henkilötietoja.**
- Uudet pyynnöt tulevat näkyviin hallintapaneelin **Päivitä tiedot** -painikkeella; reaaliaikaiset ilmoitukset eivät kuulu tähän versioon.
- Vanhaa localStorage-tietoa ei siirretä automaattisesti Supabaseen. Vanhat kuvitteelliset tietueet eivät näy ennen kuin lisäät SQL-esimerkkitiedot tai lähetät uuden testilomakkeen.
- Vielä ei tueta useita yrityksiä tai yrityskohtaisia datarajoituksia. Tämä on **yhden kuvitteellisen yrityksen demo**.

## Vianmääritys

- `503 Tietokantayhteys puuttuu`: tarkista, että `.env.local` sisältää `SUPABASE_SECRET_KEY`, ja käynnistä dev-palvelin uudestaan.
- `401 Ei käyttöoikeutta`: tarkista, että `CLIENTFLOW_OWNER_UID` vastaa Supabasen kirjautuneen käyttäjän UID:tä ja omistajan SQL-käytännöt ovat voimassa.
- `400`: tarkista, että sähköpostin domain on `example.com` ja kaikki pakolliset kentät on täytetty.
- `429`: demopyyntöjä on tehty liikaa; odota ja kokeile myöhemmin.
- Jos palvelin ei käynnisty tai build epäonnistuu, kopioi täsmällinen virheilmoitus ennen muita muutoksia.
