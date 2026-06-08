# Stil Kruševac MVP v2

Ovo je lokalno hostovana demo verzija sistema za online rezervacije frizerskog salona.

## Pokretanje

Najlakše na Windows-u:

1. Raspakuj ZIP.
2. Dupli klik na `start_localhost.bat`.
3. Otvoriće se `http://localhost:5173`.

Ako imaš Node.js:

```bash
npm start
```

Ako nemaš Node.js, može i preko Python-a:

```bash
python -m http.server 5173
```

pa otvori:

```text
http://localhost:5173
```

## Demo PIN

PIN za panel frizera je:

```text
1234
```

## Šta je ubačeno u verziju v2

- naziv salona: Stil Kruševac;
- početna strana sa rezervacijom odmah na vrhu;
- moderniji vizuelni izgled sa demo slikama frizerskog salona;
- jednostavniji proces zakazivanja za klijenta;
- izbor najbržeg slobodnog termina;
- izbor datuma i vremena;
- demo baza sa postojećim rezervacijama;
- primeri godišnjeg odmora, slobodnog dana, krsne slave, Božića i blokade dela dana;
- admin panel za usluge, radno vreme, rezervacije i blokade;
- lokalno čuvanje podataka preko `localStorage`.

## Napomena

Ovo još nije povezano sa Google Calendarom, SMS/Viber potvrdom ili pravom online bazom. To je sledeći korak kada se potvrdi izgled i logika.


## Izmena
- U panel frizera dodate su odvojene kartice **Danas** i **Sve rezervacije**.
