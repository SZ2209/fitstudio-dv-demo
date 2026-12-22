# Fit Studio DV – Gym Manager

Lokalna demonstracija na hrvatskom jeziku. Koristi Next.js App Router, React, TypeScript, Tailwind CSS i Lucide. Nema prijave, API poziva za podatke ni vanjske baze.

## Pokretanje

U raspakiranoj mapi otvorite terminal. Koristite Node.js 24 LTS ili noviji s npm-om.

```sh
npm ci
npm run dev
```

Otvorite http://localhost:3000/fitstudio-dv-demo/. Postavka legacy-peer-deps u .npmrc zaobilazi nesklad deklariranih verzija ESLint dodataka iz predloška.

## Rad s aplikacijom

- U izborniku profila promijenite ulogu. Domagoj upravlja svim podacima. Filip i Luka mogu pregledavati klijente i smjene, voditi rezervacije te evidentirati nedolaske. Za izbor simuliranog člana kao Domagoj otvorite Portal članova, odaberite osobu i zatim u profilu odaberite ulogu člana.
- Kalendar prikazuje ponavljajuće termine prema lokalnom datumu preglednika. Tjedan počinje ponedjeljkom. Nedjeljom nema treninga. Klik na termin otvara prijave. Individualni termin prima jednu osobu bilo kojeg spola i ulazi u tjednu kvotu. Grupni prima šest osoba. Za nedolazak otvorite prošli termin i označite rezerviranog člana.
- Uklanjanje od datuma vrijedi za isti dan tjedna i sat. Otkazane rezervacije prestaju se računati. Smjene se uređuju zasebno za svaki datum.
- U članarinama prazna cijena koristi paket, a nula označava besplatno članstvo. Dug je razlika između trenutačne cijene aktivne članarine i gotovinskih uplata u tekućem kalendarskom mjesecu. Uplate ostaju u povijesti. Dug se ne prenosi u sljedeći mjesec.
- Svi prikazi dijele React stanje i koriste URL oznake iza #. Preglednik čuva podatke u localStorage pod ključem fit-dv-1. Koristite jednu karticu. Podaci se ne sinkroniziraju između uređaja. Uloge služe demonstraciji i ne štite podatke. Koristite isključivo izmišljene podatke.
- Domagoj u Postavkama može vratiti 100 početnih klijenata. Time se brišu lokalne izmjene.
- 
<img width="3836" height="1793" alt="image" src="https://github.com/user-attachments/assets/05b8a451-aafb-4942-af6e-07609b4589a1" />

## Provjere i produkcija

```sh
npx tsc --noEmit
npm run lint
node --experimental-strip-types demo.test.mjs
npm run build
```

Turbopack treba dopuštenu lokalnu komunikaciju između procesa za obradu Tailwind CSS-a.

## GitHub Pages

U repozitoriju SZ2209/fitstudio-dv-demo pod Settings → Pages → Build and deployment odaberite GitHub Actions kao Source. Svaki push na main pokreće .github/workflows/deploy.yml. Nakon uspješne izgradnje workflow objavljuje sadržaj mape out na https://sz2209.github.io/fitstudio-dv-demo/. Za lokalni razvoj koristite npm run dev jer next start ne podržava statički export.

Demo podaci u localStorage ostaju odvojeni za localhost i sz2209.github.io.
