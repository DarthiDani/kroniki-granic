# Kroniki Granic

Strategia dla jednego gracza na uproszczonej mapie powiatu myślenickiego. Gra ma krótki samouczek z próbną wyprawą. W trakcie kampanii można do niego wrócić przyciskiem **Jak grać**.

## Gra offline

Wybierz [Kroniki-Granic-Powiat-Myslenicki.html](Kroniki-Granic-Powiat-Myslenicki.html), użyj **Download raw file** i otwórz pobrany plik w przeglądarce. Możesz też wysłać go jako pojedynczy załącznik.

## Kod źródłowy

| Ścieżka | Zawartość |
| --- | --- |
| [index.html](index.html) | Układ strony, przyciski i treść samouczka |
| [styles/](styles) | Wygląd gry i dopasowanie do telefonu |
| [src/game/](src/game) | Stan gry, podbój, budynki, pakty i ruchy botów |
| [src/map/](src/map) | Dane geograficzne, rysowanie i sterowanie mapą |
| [src/ui/](src/ui) | Obsługa przycisków, aktualizacja ekranu i samouczek |

Aby uruchomić wersję modułową, pobierz całe repozytorium. W jego katalogu uruchom:

```sh
python -m http.server 8000
```

Potem otwórz [http://localhost:8000](http://localhost:8000). Po zmianie kodu zbuduj ponownie plik do wysyłania.

```sh
python scripts/build-offline.py
```
