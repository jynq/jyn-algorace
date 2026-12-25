import type { SortAlgorithm } from './events'
import { bubblePseudocode, bubbleSort } from './sorting/bubble'
import { heapPseudocode, heapSort } from './sorting/heap'
import { insertionPseudocode, insertionSort } from './sorting/insertion'
import { mergePseudocode, mergeSort } from './sorting/merge'
import { quickPseudocode, quickSort } from './sorting/quick'
import { selectionPseudocode, selectionSort } from './sorting/selection'

export interface SortExplanation {
  /** One everyday-life sentence that captures the idea. */
  analogy: string
  /** Successive steps in plain language. */
  steps: string[]
  /** When the algorithm works well. */
  goodFor: string
  /** When to choose something else. */
  weakAt: string
  /** What to look at during the animation. */
  watchFor: string
  complexity: { best: string; average: string; worst: string; memory: string }
  stable: boolean
}

export interface SortAlgorithmInfo {
  id: string
  name: string
  complexity: string
  description: string
  explanation: SortExplanation
  pseudocode: string[]
  run: SortAlgorithm
}

export const SORT_ALGORITHMS: SortAlgorithmInfo[] = [
  {
    id: 'bubble',
    name: 'Bubble sort',
    complexity: 'O(n²)',
    description: 'Porównuje sąsiadów i przepycha największy element na koniec w każdym przejściu.',
    explanation: {
      analogy:
        'Jak bąbelki w szklance wody: największe wartości powoli „wypływają” na koniec tablicy, jedna na każde przejście.',
      steps: [
        'Idź od lewej do prawej i porównuj każdą parę sąsiednich elementów.',
        'Jeśli lewy jest większy od prawego, zamień je miejscami.',
        'Po jednym przejściu największy element jest już na samym końcu.',
        'Powtarzaj dla coraz krótszej, nieposortowanej części.',
        'Jeśli w całym przejściu nie było żadnej zamiany, tablica jest posortowana i można skończyć.',
      ],
      goodFor: 'Nauka: to najprostszy do zrozumienia algorytm. Szybko kończy na danych już posortowanych.',
      weakAt: 'Wszystkie większe zbiory. Przy 500 elementach robi ok. 125 tys. porównań.',
      watchFor: 'Zielony „ogon” posortowanych elementów rośnie od prawej strony o jeden słupek na przejście.',
      complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', memory: 'O(1)' },
      stable: true,
    },
    pseudocode: bubblePseudocode,
    run: bubbleSort,
  },
  {
    id: 'insertion',
    name: 'Insertion sort',
    complexity: 'O(n²)',
    description: 'Wstawia kolejne elementy na właściwe miejsce w posortowanym prefiksie. Szybki dla prawie posortowanych danych.',
    explanation: {
      analogy:
        'Jak układanie kart w ręce: bierzesz kolejną kartę i wsuwasz ją między już ułożone, w odpowiednie miejsce.',
      steps: [
        'Lewa część tablicy (na początku jeden element) jest posortowana.',
        'Weź pierwszy element z nieposortowanej części.',
        'Przesuwaj go w lewo, zamieniając z sąsiadem, dopóki sąsiad jest większy.',
        'Gdy trafi na mniejszy lub równy element, jest na swoim miejscu.',
        'Powtarzaj, aż cała tablica znajdzie się w posortowanej części.',
      ],
      goodFor: 'Małe tablice i dane prawie posortowane. Dlatego szybkie algorytmy, np. Tim sort, używają go do krótkich fragmentów.',
      weakAt: 'Dane odwrócone: każdy element musi przejść całą drogę na początek.',
      watchFor: 'Pojedyncze słupki „wędrują” w lewo, aż znajdą swoje miejsce. Na wzorcu „Prawie posortowane” kończy błyskawicznie.',
      complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', memory: 'O(1)' },
      stable: true,
    },
    pseudocode: insertionPseudocode,
    run: insertionSort,
  },
  {
    id: 'selection',
    name: 'Selection sort',
    complexity: 'O(n²)',
    description: 'Szuka minimum w nieposortowanej części i stawia je na początku. Zawsze tyle samo porównań.',
    explanation: {
      analogy:
        'Jak ustawianie ludzi według wzrostu: szukasz najniższej osoby w kolejce i stawiasz ją na początku, potem następnej najniższej itd.',
      steps: [
        'Przejrzyj całą nieposortowaną część i zapamiętaj najmniejszy element.',
        'Zamień go z pierwszym elementem nieposortowanej części.',
        'Ten element jest już na swoim miejscu, więc posortowana część rośnie o jeden.',
        'Powtarzaj, aż zostanie jeden element.',
      ],
      goodFor: 'Sytuacje, w których zapis jest drogi: robi najwyżej n−1 zamian.',
      weakAt: 'Prawie wszystko inne. Zawsze robi tyle samo porównań, nawet dla posortowanych danych.',
      watchFor: 'Żółty znacznik przebiega całą resztę tablicy przed każdą zamianą. Licznik zamian rośnie bardzo wolno.',
      complexity: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', memory: 'O(1)' },
      stable: false,
    },
    pseudocode: selectionPseudocode,
    run: selectionSort,
  },
  {
    id: 'merge',
    name: 'Merge sort',
    complexity: 'O(n log n)',
    description: 'Dzieli tablicę na połówki, sortuje je rekurencyjnie i scala. Stabilny.',
    explanation: {
      analogy:
        'Jak sortowanie stosu klasówek we dwoje: dzielicie stos na pół, każdy sortuje swoją część, a potem łączycie je, biorąc zawsze mniejszą kartkę z wierzchu.',
      steps: [
        'Podziel tablicę na dwie połowy.',
        'Każdą połowę posortuj w ten sam sposób, dzieląc dalej aż do pojedynczych elementów.',
        'Pojedynczy element jest zawsze posortowany.',
        'Scalaj pary posortowanych kawałków: porównuj ich pierwsze elementy i przepisuj mniejszy.',
        'Na końcu scalasz dwie posortowane połowy całej tablicy.',
      ],
      goodFor: 'Duże zbiory, gdy liczy się przewidywalny czas i stabilność (równe elementy zachowują kolejność).',
      weakAt: 'Zużycie pamięci: potrzebuje dodatkowego miejsca na kopie scalanych fragmentów.',
      watchFor: 'Najpierw porządkują się małe kawałki, potem coraz większe bloki. Zamian jest zero, są tylko zapisy.',
      complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', memory: 'O(n)' },
      stable: true,
    },
    pseudocode: mergePseudocode,
    run: mergeSort,
  },
  {
    id: 'quick',
    name: 'Quick sort',
    complexity: 'O(n log n) średnio',
    description: 'Dzieli tablicę wokół pivota (Lomuto). Na posortowanych danych spada do O(n²).',
    explanation: {
      analogy:
        'Jak dzielenie klasy na „niższych” i „wyższych” od wybranej osoby, a potem to samo w każdej grupie osobno.',
      steps: [
        'Wybierz jeden element jako pivot (tutaj: ostatni w zakresie).',
        'Przejdź przez zakres i przenieś na lewo wszystko, co jest mniejsze od pivota.',
        'Postaw pivot zaraz za mniejszymi elementami. Teraz jest na swoim ostatecznym miejscu.',
        'Powtórz to samo osobno dla lewej i prawej części.',
      ],
      goodFor: 'Dane losowe. W praktyce jest często najszybszy, bo działa w miejscu i dobrze korzysta z pamięci podręcznej.',
      weakAt: 'Dane już posortowane lub odwrócone, gdy pivot to ostatni element: każdy podział jest maksymalnie nierówny.',
      watchFor: 'Zielone słupki to kolejne pivoty, które trafiły na swoje miejsce. Porównaj wzorce „Losowe” i „Posortowane”.',
      complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', memory: 'O(log n)' },
      stable: false,
    },
    pseudocode: quickPseudocode,
    run: quickSort,
  },
  {
    id: 'heap',
    name: 'Heap sort',
    complexity: 'O(n log n)',
    description: 'Buduje kopiec max i wielokrotnie przenosi jego szczyt na koniec tablicy.',
    explanation: {
      analogy:
        'Jak turniej, w którym zwycięzca zawsze stoi na szczycie drabinki: zabierasz go, a na jego miejsce awansuje kolejny najlepszy.',
      steps: [
        'Ułóż tablicę w kopiec: drzewo, w którym każdy rodzic jest większy od swoich dzieci. Największy element trafia na początek.',
        'Zamień pierwszy (największy) element z ostatnim w nieposortowanej części.',
        'Ostatni element jest już na swoim miejscu.',
        'Napraw kopiec: nowy element na szczycie „spada” w dół, aż rodzic znów będzie większy od dzieci.',
        'Powtarzaj, aż kopiec będzie pusty.',
      ],
      goodFor: 'Gdy potrzebna jest gwarancja O(n log n) bez dodatkowej pamięci.',
      weakAt: 'W praktyce zwykle wolniejszy od Quick sorta, bo skacze po odległych miejscach w tablicy.',
      watchFor: 'Zamiany między początkiem a końcem tablicy i zielony ogon rosnący od prawej, jak w Bubble sorcie, ale znacznie szybciej.',
      complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', memory: 'O(1)' },
      stable: false,
    },
    pseudocode: heapPseudocode,
    run: heapSort,
  },
]

export function getSortAlgorithm(id: string): SortAlgorithmInfo {
  const found = SORT_ALGORITHMS.find((a) => a.id === id)
  if (!found) throw new Error(`Nieznany algorytm: ${id}`)
  return found
}
