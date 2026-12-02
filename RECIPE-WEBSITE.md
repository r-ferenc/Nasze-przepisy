# Nasze przepisy 2.0 – wersja robocza

Gałąź: feature/recipe-website-v2. Nie scalać bez akceptacji właściciela.

- Katalog generowany z opublikowanych plików Markdown w src/site/notes/01_Prywatne/Przepisy. Pomysły do sprawdzenia pozostają osobnym odnośnikiem.
- Istniejące adresy permalink i mechanizm Digital Garden pozostają bez zmian.
- Zdjęcia pobierane z pierwszego istniejącego lokalnego załącznika; brak zdjęcia ma neutralny placeholder.
- Wyszukiwanie po nazwie, kategorii, tagach i składnikach, z ignorowaniem polskich znaków.
- Motyw zgodny z ustawieniami systemu, z zapamiętywaniem ręcznego wyboru.
- Przelicznik porcji wymaga podanej liczby porcji; przelicza rozpoznane początkowe liczby, ułamki i zakresy w składnikach, nie zmienia instrukcji ani czasu pieczenia. Złożone ilości wymagają ręcznej kontroli.
- Nie zmieniano przepisów, prywatnego repozytorium ani konfiguracji Vercel.

## Testy akceptacyjne

1. Build Eleventy/SCSS i preview Vercel dla gałęzi.
2. Strona główna: wszystkie dziewięć przepisów, poprawne linki, kategorie oraz siedem istniejących zdjęć.
3. Wyszukiwanie np. kurczak, maka i filtrowanie razem z kategorią.
4. Mobilny układ, klawiatura i przełącznik motywu po przeładowaniu.
5. Kurczak: 4 → 2 porcje (600 → 300 g, 50–100 → 25–50 ml), reset; niezależne checkboxy.
6. Starszy przepis bez liczby porcji: brak wymyślonej wartości.
7. Brak zdjęcia: placeholder, bez pobierania grafiki z zewnętrznych domen.
8. Publikacja następnej notatki w odpowiednim katalogu: automatyczne pojawienie się w katalogu.

## Tryb gotowania

Przełącznik na stronie przepisu domyślnie wyłączony. Screen Wake Lock API wymaga HTTPS i wspieranej przeglądarki. Po ukryciu karty blokada jest zwalniana; po powrocie przy włączonym trybie ponawiana. Opuszczenie strony wyłącza tryb. Stan informuje o faktycznej blokadzie, odmowie i zwolnieniu przez system. Nie zapisujemy wyboru w localStorage, nie stosujemy sztucznego odtwarzania multimediów. Testy automatyczne obejmują aktywację, zwalnianie, powrót, odmowę i opóźnioną odpowiedź. Ręcznie sprawdzić na telefonie po czasie normalnego wygaszania.
