# Algorace

[English](README.md) | **Polski**

Wizualizator algorytmów sortowania i szukania drogi: animacje na Canvas, oś czasu w obie strony, podświetlany pseudokod i link odtwarzający dokładnie ten sam przebieg.

**Demo:** https://jynq.github.io/jyn-algorace/

## Funkcje

- sortowanie Bubble, Insertion, Selection, Merge, Quick i Heap; wyścigi 2–4 algorytmów na tych samych danych
- A*, Dijkstra i BFS na edytowalnej mapie ze ścianami, błotem i generatorem labiryntów
- wzorce danych, regulacja prędkości, krok w przód i wstecz, liczniki operacji
- cała konfiguracja zapisana w adresie URL
- interfejs po polsku i po angielsku, motyw jasny i ciemny

## Instalacja

Wymaga Node.js 22.12 lub nowszego.

```bash
git clone https://github.com/jynq/jyn-algorace.git
cd jyn-algorace
npm install
npm run dev
```

## Testy i build

```bash
npm test
npm run typecheck
npm run build
```

## Architektura

| Ścieżka | Zawartość |
| --- | --- |
| `src/core` | Algorytmy jako generatory zdarzeń i dane z ziarnem, bez DOM |
| `src/engine` | Zapis przebiegu ze snapshotami, wyścig i zegar |
| `src/view` | Renderery Canvas |
| `src/ui` | React i Zustand |
| `src/share` | Konfiguracja w adresie URL |
| `src/i18n` | Teksty po polsku i po angielsku |

Aby dodać algorytm, napisz generator w `src/core/sorting` i dopisz go w `src/core/registry.ts`. Push na `main` publikuje stronę na GitHub Pages.
