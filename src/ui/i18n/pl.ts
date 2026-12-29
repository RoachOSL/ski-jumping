import type { en, enTuning } from './en.ts'

export const pl: typeof en = {
  title: 'Skoki narciarskie',
  switchLanguage: 'EN – switch to English',
  smallScreen: {
    title: 'Gra potrzebuje większego okna',
    description: 'Zagraj na komputerze, w oknie co najmniej 1280 × 720.',
  },
  graphicsLost: {
    title: 'Grafika przestała działać',
    description: 'Przeglądarka nie mogła narysować gry.',
    reload: 'Odśwież stronę',
  },
  hint: {
    gate: 'Kliknij, aby ruszyć z belki',
    inrun:
      'Kontruj drżenie nart, bo zwalnia. Kliknij na czerwonej linii i pociągnij mysz do siebie',
    flight:
      'Pociągnij mysz, aby rozłożyć narty. Przed ziemią popchnij ją i kliknij',
    trainingFlight:
      'Pociągnij mysz i trzymaj znacznik w jasnym polu. Przed ziemią popchnij ją i kliknij',
  },
  training: 'Trening: pokaż pozycję w locie',
  clickMark: 'Ślad kliknięcia: pokaż na rozbiegu',
  takeOffStrip: {
    title: 'Gdzie było kliknięcie',
    edge: 'próg',
    you: 'ty',
  },
  jumpSettings: 'Ustawienia skoku',
  windPreset: 'Tryb wiatru',
  paused: 'Pauza – kliknij, aby grać dalej',
  hud: {
    speed: 'Prędkość',
    speedUnit: 'km/h',
    wind: 'Wiatr',
    windUnit: 'm/s',
    windKind: {
      calm: 'cisza',
      headwind: 'pod narty',
      tailwind: 'w plecy',
      fromLeft: 'z lewej',
      fromRight: 'z prawej',
    },
    balance: 'Równowaga',
    position: 'Pozycja w locie',
    pullBack: 'Pociągnij mysz do siebie',
    pushForward: 'Popchnij mysz do przodu',
    holdPosition: 'Dobra pozycja',
  },
  wind: {
    none: 'Bez wiatru',
    light: 'Słaby wiatr',
    steady: 'Pod narty',
    tailwind: 'W plecy',
    side: 'Wiatr boczny',
    gusts: 'Wiatr zmienny',
    strong: 'Silne podmuchy',
  },
  result: {
    title: 'Wynik',
    length: '{{metres}} m',
    record: 'Nowy najdłuższy skok',
    landing: {
      telemark: 'Telemark',
      'two-feet': 'Lądowanie na dwie nogi',
      touch: 'Lądowanie za późno, podpórka',
      fall: 'Upadek',
    },
    fallCause: {
      'no-landing': 'Zabrakło kliknięcia przed ziemią',
      'late-landing': 'Kliknięcie za późno, tuż nad ziemią',
      'hard-landing': 'Zbyt mocne uderzenie o ziemię',
    },
    takeOff: 'Wybicie',
    early: '{{milliseconds}} ms za wcześnie, {{metres}} m przed progiem',
    late: 'próg przestrzelony o {{metres}} m, {{milliseconds}} ms za późno',
    onTime: 'idealnie na progu',
    withoutPush: '{{text}}, bez wybicia',
    noTakeOff: 'brak, nie było kliknięcia przy progu',
    position: 'Pozycja w locie',
    noPosition: 'zbyt krótki lot, by ją ocenić',
    upright: 'średnio o {{degrees}}° za prosto',
    flat: 'średnio o {{degrees}}° za płasko',
    unsteady: 'niespokojna, średnio {{degrees}}° błędu',
    good: 'bardzo dobra',
    metres: 'Gdzie uciekły metry?',
    part: {
      inrun: 'Rozbieg',
      takeOff: 'Wybicie',
      flight: 'Pozycja w locie',
      landing: 'Lądowanie',
      wind: 'Wiatr',
    },
    tip: {
      inrun: 'Najwięcej metrów uciekło na rozbiegu. Kontruj drżenie nart.',
      takeOff:
        'Najwięcej metrów uciekło przy wybiciu. ' +
        'Kliknij na czerwonej linii.',
      flight:
        'Najwięcej metrów uciekło w locie. ' +
        'Trzymaj najlepszą pozycję i równowagę.',
      landing:
        'Najwięcej metrów uciekło przy lądowaniu. Kliknij nieco później.',
      touch: 'Uciekło bardzo mało metrów, ale przed ziemią kliknij wcześniej.',
      none: 'Uciekło bardzo mało metrów. Świetny skok!',
    },
    again: 'Jeszcze raz',
  },
  camera: {
    title: 'Kamera',
    view: { inrun: 'Najazd', flight: 'Lot', landing: 'Lądowanie' },
    field: {
      distance: 'Odległość',
      height: 'Wysokość',
      lookAhead: 'Patrzy przed siebie',
      lookHeight: 'Patrzy w górę lub w dół',
      fieldOfView: 'Kąt widzenia',
    },
    smoothing: 'Szybkość podążania',
    copy: 'Skopiuj wartości',
  },
  graph: {
    title: 'Wysokość nad zeskokiem',
    yours: 'Twój skok',
    best: 'Najlepszy możliwy',
    point: '{{distance}} m: {{height}} m nad zeskokiem',
  },
}

export const plTuning: typeof enTuning = {
  title: 'Strojenie skoku',
  nextJump:
    'Zmiany działają od następnego skoku i znikają po odświeżeniu. Skoki po strojeniu nie liczą się do rekordu.',
  physics: 'Skok',
  controls: 'Ruch myszy (mniej = większa czułość)',
  field: {
    inrunDriftShare: 'Drżenie nart na rozbiegu',
    inrunTugChance: 'Szansa na szarpnięcie nart',
    lateTakeOffTimeLimit: 'Najpóźniejsze wybicie za progiem',
    fullLeanPenaltyTime: 'Pełna kara za pozycję po wybiciu',
    leanResponseTime: 'Czas reakcji na wychylenie',
    pixelsForFullPull: 'W przód i w tył',
    pixelsForFullSideOnInrun: 'Na boki na rozbiegu',
    pixelsForFullSideInFlight: 'Na boki w locie',
  },
  ms: '{{value}} ms',
  px: '{{value}} px',
  copy: 'Skopiuj zmiany',
  reset: 'Przywróć domyślne',
  copied: 'Zmiany skopiowane.',
  manual: 'Schowek jest niedostępny. Zaznacz i skopiuj wartości poniżej.',
}
