# Algorace

Wizualizator algorytmów sortowania i szukania drogi: animacje na Canvas, oś czasu z przewijaniem w obie strony, pseudokod podświetlany na żywo i link, który odtwarza dokładnie ten sam przebieg.

**Demo:** https://jynq.github.io/jyn-algorace/

## Uruchomienie

```bash
npm install
npm run dev        # serwer deweloperski
npm test           # testy rdzenia i silnika (Vitest + fast-check)
npm run typecheck  # w tym sprawdzenie, że rdzeń nie używa DOM
npm run build
```

## Co już działa (etap 1–2)

- 6 algorytmów: Bubble, Insertion, Selection, Merge, Quick (Lomuto), Heap
- wyścig: 2–4 algorytmy obok siebie na tych samych danych, ze wspólnym sterowaniem i podium
- szukanie drogi: A*, Dijkstra i BFS na tej samej mapie, z rysowaniem ścian i błota, przeciąganiem startu i celu oraz generatorem labiryntów
- 6 wzorców danych: losowe, posortowane, odwrócone, prawie posortowane, mało unikalnych, organy
- prędkość od 1 do 1000 kroków na sekundę (skala logarytmiczna)
- krok w przód i wstecz, suwak osi czasu, skróty: spacja, strzałki
- liczniki porównań, zamian i zapisów, czas animacji i rzeczywisty czas obliczeń algorytmu
- stan w adresie URL (`?algo=quick&data=random&n=80&seed=42`) i przycisk kopiowania linku, dla wyścigu `?race=quick,merge,heap&data=random&n=80&seed=42`
- link do siatki `?path=astar,dijkstra,bfs&map=maze&size=m&seed=42`; ręcznie zmieniona mapa trafia do linku w całości

## Architektura

```
src/
├─ core/     czysty TypeScript, zero DOM: algorytmy jako generatory zdarzeń, dane z ziarnem
│  └─ grid/  mapa, generatory map i algorytmy szukania drogi
├─ engine/   SortTrace (zapis zdarzeń + snapshoty co 500 kroków), GridTrace, Race (kilka przebiegów na wspólnej osi) i Player (zegar)
├─ view/     renderery słupków i siatki na Canvas, dostają tylko stan
├─ ui/       React + Zustand: panel sterowania i pętla requestAnimationFrame
└─ share/    kodowanie konfiguracji w URL
```

Algorytm nigdy nie rysuje. Zwraca (`yield`) zdarzenia `compare`, `swap`, `set`, `sorted`, a każde niesie numer linii pseudokodu. `SortTrace` zapisuje je raz, dzięki czemu przewijanie wstecz to powrót do najbliższego snapshotu i dogranie brakujących zdarzeń.

Granica jest pilnowana przez kompilator: `tsconfig.pure.json` obejmuje `src/core` i `src/engine` bez biblioteki `DOM`, więc `document` czy `window` w algorytmie nie przejdzie `npm run typecheck`.

### Jak dodać algorytm

1. Utwórz `src/core/sorting/twoj.ts` z generatorem `function* (a: number[]): Generator<SortEvent>` i tablicą pseudokodu.
2. Dopisz wpis w `src/core/registry.ts`.

Testy w `src/core/__tests__/sorting.test.ts` obejmą go automatycznie.

## Deploy

`.github/workflows/ci.yml` uruchamia lint, testy i build, a po pushu na `main` publikuje stronę na GitHub Pages (w ustawieniach repo: Pages → Source: GitHub Actions).

Build używa ścieżek względnych (`base: './'`), więc działa zarówno pod `github.io/jyn-algorace/`, jak i pod własną domeną.
