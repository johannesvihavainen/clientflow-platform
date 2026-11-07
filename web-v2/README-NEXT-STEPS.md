# ClientFlow V2 – seuraavat 4 vaihetta

Tämä patch perustuu viimeisimpään tässä keskustelussa tehtyyn **ClientFlow-V2-Finnish-Supabase.zip** -versioon. Kaikki käyttöliittymätekstit pysyvät suomeksi. Muutokset ovat **yhdelle kuvitteelliselle yritykselle**, eivät vielä usean yrityksen SaaS-tuote.

## 0. Säilytä toimiva versio

1. Tallenna toimiva `web-v2` GitHubiin ilman `.env.local`-tiedostoa.
2. Kopioi `web-v2` varmuuskopioksi.
3. Pura tämän ZIP:n `web-v2/`-kansio repositorion juureen. Korvaa paketin tiedostot. Mukana on vain lisättävät/muutettavat lähdetiedostot, ei `node_modules` eikä salaisuuksia.
4. Jos muokkasit jotakin näistä tiedostoista paketoinnin jälkeen, tarkista erot ennen korvaamista.

## 1. Next.js: prerender-varoituksen korjaus

`app/dashboard/page.tsx` suorittaa nyt `await connection()` suojatun `VerifiedDashboard`-komponentin alussa, nykyisen Suspense-rajan sisällä. Vanhat `export const runtime = 'nodejs'` ja `export const dynamic = 'force-dynamic'` -rivimääritykset poistettu molemmista API-reiteistä yhteensopivuuden vuoksi.

Käynnistä `npm.cmd run build` ja tarkista, ettei `blocking-prerender-current-time` enää näy. Jos se edelleen näkyy, ota tarkka virheloki talteen.

## 2. Sähköposti-ilmoitukset Resendillä

1. Rekisteröidy osoitteessa https://resend.com ja luo API-avain.
2. Lisää ja vahvista **oma lähettäjädomain** Resendissä (DNS-tietueet) ennen tuotantokäyttöä. Resend testitila voi rajoittaa vastaanottajaosoitteita.
3. Lisää omaan `web-v2/.env.local`-tiedostoon (ÄLÄ laita GitHubiin):

   ```dotenv
   RESEND_API_KEY=re_YOUR_API_KEY
   RESEND_FROM_EMAIL="ClientFlow <ilmoitukset@YOUR_VERIFIED_DOMAIN.fi>"
   ```

4. Suorita SQL-migraatio alta, avaa omistajana `http://localhost:3000/settings` ja tallenna oma oikea sähköpostiosoitteesi kohtaan **Ilmoitusten vastaanottajan sähköposti**.
5. Lähetä **kuvitteellinen** tarjouspyyntö (esim. `maija@example.com`) ja katso saapuuko ilmoitus sähköpostiisi.

Sähköposti lähtee vain jos tietokantaan tallennus onnistui. Jos sähköpostin lähetys epäonnistuu, tallennettua tarjouspyyntöä ei poisteta. Tällä demon toteutuksella ei vielä ole pysyvää sähköpostijonoa tai automaattista uudelleenyritystä; se olisi seuraava tuotantoparannus.

## 3. Yrityskohtaiset asetukset

Suorita **Supabase → SQL Editor** -sivulla:

`web-v2/sql/02-asetukset-ja-rajoitukset.sql`

Vaihda jokaiseen kohtaan `YOUR_OWNER_UUID` sama Supabase Authentication User UID, jolla nykyinen omistajatili toimii. SQL luo:

- `business_settings`: yhden demo-yrityksen asetukset ja omistajan RLS-käytännöt.
- `demo_rate_limits`: rajoitettujen julkisten tarjouspyyntöjen laskuri.
- `take_demo_rate_limit(...)`: palvelimen salaisella avaimella käytettävä tietokantafunktio.

**Älä julkaise salaisia avaimia tai muuta `inquiries`-taulun omistajakäytäntöjä.** SQL tulee suorittaa yksi kerta (jos ajat uudelleen, olemassa olevien käytäntöjen nimet voivat aiheuttaa virheen).

Kirjaudu sisään ja avaa `/settings`. Voit muuttaa nimeä, iskulausetta, osoitetta, brändiväriä, palveluita ja esimerkkihintoja. Kotisivu lukee nämä tallennetut tiedot Supabasesta. Myös palvelujen valinta ja palvelujen validointi käyttävät samoja tietoja.

**Huomio:** Tämä on vain **yhden yrityksen** asetussivu. Aidossa moniyritysmallissa yrityksillä tulee olla `business_id` kaikissa kyselyissä, membership-roolit ja tenant-kohtaiset RLS-käytännöt. Älä kopioi tämän version yhden omistajan tietomallia suoraan maksaville asiakkaille.

## 4. Julkinen demo ilman oikeita asiakastietoja

Nykyinen paikallinen demo toimii edelleen ilman Cloudflare-avaimia. Tuotantoympäristössä uusi API hylkää julkiset lähetykset, ellei erikseen oteta käyttöön Turnstile-suojausta, tietokantapohjaista pyyntöjen rajoitusta ja oikeaa hostin tarkistusta.

1. Luo ilmainen **Cloudflare Turnstile** -widget osoitteessa https://dash.cloudflare.com/. Määritä oman demon julkinen hostname (esim. `demo.yourdomain.fi`).
2. Kopioi sivuston **site key** ja **secret key**.
3. Aseta julkisen hosting-palvelun ympäristömuuttujat (eri kuin paikalliset `.env.local`-arvot):

   ```dotenv
   ENABLE_PUBLIC_DEMO=true
   PUBLIC_SITE_ORIGIN=https://demo.yourdomain.fi
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=YOUR_PUBLIC_SITE_KEY
   TURNSTILE_SECRET_KEY=YOUR_PRIVATE_TURNSTILE_SECRET
   TURNSTILE_ALLOWED_HOSTNAME=demo.yourdomain.fi
   DEMO_RATE_LIMIT_SALT=GENERATE_LONG_RANDOM_SERVER_ONLY_VALUE
   ```

4. Muista myös kolme olemassa olevaa Supabase-muuttujaa (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `CLIENTFLOW_OWNER_UID`) sekä server-only `SUPABASE_SECRET_KEY`.
5. Suorita SQL-migraatio ensin, muuten nopeusrajoitus epäonnistuu suljetusti (503).
6. Testaa, että Turnstile näkyy lomakkeessa, token tarkistetaan palvelimella, lomake tallentaa kuvitteellisen pyynnön ja dashboard vaatii kirjautumisen.
7. Varmista myös testit ilman tokenia (403), väärennetyllä tokenilla (403), liian tiheillä lähetyksillä (429) ja ilman omistajan kirjautumista (401).

**Tietosuojarajoitus:** Tämä versio hyväksyy edelleen vain `example.com`, `example.org` ja `example.net` -osoitteita ja sen sisältö on kuvitteellista. ÄLÄ kerää oikeiden asiakkaiden henkilötietoja vielä. Ennen oikeaa käyttöä tarvitset tietosuojaselosteen, poistopyynnöt, säilytysajat, rekisterinpitäjän/käsittelijän roolien määrittelyn, tietojenkäsittelysopimukset, toimivan oikean palveluprosessin, valvonnan ja tuotannon turvallisuustestit.

Rajoitus nojaa hosting-palvelun välittämiin IP-osoitetietoihin ja Turnstileen. Turvalliseen julkiseen tuotantokäyttöön kannattaa lisäksi määrittää reuna-/WAF-nopeusrajoitukset luotettavalla hosting-palvelulla. Paikallisen kehityksen muistissa oleva rajoitus ei yksin riitä.

## Testaus PowerShellissä

Aja komennot **erikseen** `web-v2`-kansiossa:

```powershell
npm.cmd install
npm.cmd run lint
npm.cmd run build
npm.cmd run dev
```

- `/` tai `/home-page` – suomenkielinen asiakassivu.
- `/login` – Supabase-kirjautuminen.
- `/dashboard` – kirjautumisen vaativa tarjouspyyntöhallinta.
- `/settings` – kirjautumisen vaativat yritysasetukset.

Jos build epäonnistuu, lähetä virhe kokonaisuudessaan ennen lisämuutoksia.

## Tarkistustaso

Tälle lähdekoodipaketille on tehty TS/TSX-syntaksin tarkistus ja polkujen tarkistus. **Next.js:n täydellistä tuotantobuildia ja aitoa Supabase/Resend/Turnstile-yhteyttä ei voitu suorittaa täällä**; varmista ne Windows-koneellasi. Nämä muutokset eivät itsessään tee palvelusta valmista maksavien asiakkaiden todellisten henkilötietojen käsittelyyn.
