---
title: "AI SDLC: od pomysłu do utrzymania"
description: "Agent pisze kod w godziny, więc praca przesuwa się gdzie indziej: na dokumenty przed pierwszą linią i na harness, który trzyma pętlę w ryzach. Przechodzę cały cykl na przykładzie mojego projektu Kaleta i opisuję, co w nim przy okazji naprawiłem."
pubDate: 2027-01-11
tags: [ai, agenci, sdlc, bezpieczenstwo]
draft: false
levels:
  - name: "Powierzchnia"
    audience: "Dla osoby, która decyduje o wprowadzeniu agentów do zespołu i chce wiedzieć, gdzie przesuwa się praca i koszt"
    body: |
      Agent AI pisze kod szybciej, niż zdążę go przeczytać. Przez to praca przenosi się w dwa miejsca. Na początek: zanim agent napisze pierwszą linię, muszą istnieć dokumenty, które mówią, co budujemy, w jakich granicach i jak sprawdzimy, że działa. I na całą resztę życia projektu: harness, czyli zestaw bramek, hooków (skryptów uruchamianych automatycznie przy akcjach agenta) i testów, który pilnuje pętli „pisz, sprawdź, popraw”.

      Dużą część tej pracy robi się raz, przy przygotowaniu projektu. Fundament jest taki sam jak w zespołach ludzi: środowisko testowe, bramki i review. Reszta zależy od języka i od tego, co kodujemy.

      <figure>
      <img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-naglowek.jpg" alt="Ilustracja: biały robot kładzie granatową paczkę na okrągłą taśmę, po której krążą kolejne paczki, a czerwone ramię sprawdza ją przed wysłaniem dalej" loading="lazy">
      <figcaption>Agent puszcza pracę w obieg, a bramka sprawdza ją przy każdym okrążeniu.</figcaption>
      </figure>

      Cały cykl pokazuję na Kalecie, moim budżecie domowym na licencji open source. Pisząc ten tekst, przeszedłem Kaletę według tej samej listy i naprawiłem to, co znalazłem. Opis jest na końcu.

      Tekst ma trzy poziomy. Pierwszy jest dla osoby, która decyduje: czym jest AI SDLC, gdzie przesuwa się praca i ile to kosztuje. Drugi przechodzi cykl krok po kroku. Trzeci pokazuje harness od środka, koszt pętli, bezpieczeństwo samego agenta i fabryki kodu.

      ### Czym jest AI SDLC

      SDLC (software development life cycle) to cykl życia oprogramowania: wymagania, projekt, wytwarzanie, testy, wydanie i utrzymanie. **AI SDLC** to ten sam cykl, tylko na każdym etapie część pracy wykonują agenci AI. Człowiek ustala, co budujemy, podejmuje decyzje i podpisuje się pod wynikiem.

      Agent przyspiesza głównie jeden etap tego cyklu, pisanie kodu, więc w skali całej firmy zysk jest dużo mniejszy niż przy samym kodzie. Łukasz Kałużny i Szymon Warda przeszli cykl faza po fazie w odcinku 204 Patoarchitektów, polskiego podcastu o architekturze oprogramowania, i przytoczyli szacunek Krzysztofa Dąbrowskiego z mBanku: w skali całego procesu AI daje 3–4%, bo pisanie kodu to tylko jeden z wielu procesów <a class="ref" href="#zrodlo-1">[1]</a>. Przy wymaganiach AI pomaga myśleć, ale nie pójdzie do działu prawnego ani do zakupów. Tylko człowiek może też powiedzieć, że czegoś jednak nie potrzebujemy. Na Łukasza i Szymona będę się w tym tekście powoływał częściej, bo ich obserwacje dużo dla mnie znaczą.

      ### Vibe coding a podejście inżynierskie

      Andrej Karpathy, jeden z najbardziej znanych badaczy AI, nazwał w lutym 2025 **„vibe codingiem”** pracę, w której poddajesz się klimatowi i zapominasz, że kod w ogóle istnieje <a class="ref" href="#zrodlo-2">[2]</a>. Simon Willison, programista, który od lat pisze na blogu o narzędziach AI, doprecyzował, że vibe coding to budowanie oprogramowania z modelem bez czytania kodu, który model napisał <a class="ref" href="#zrodlo-3">[3]</a>. Do prototypu na weekend to wystarczy i daje dużo frajdy.

      Na dłuższą metę wygląda to tak, jak pokazywałem w prezentacji „AI Agenci”. Pierwszego dnia prosisz AI „zrób apkę”. Działa, jest euforia. Po tygodniu dokładasz funkcje ad hoc i trochę się już plącze, ale niby jest dobrze. Po dwóch tygodniach błąd w jednym miejscu psuje trzy inne, a bez testów nie wiesz, co zepsułeś. Po miesiącu próbujesz refaktoru i okazuje się, że agent nie rozumie własnego kodu. Po dwóch miesiącach zaczynasz od nowa.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-vibe-coding.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-vibe-coding.svg" alt="Oś czasu: dzień 1 euforia, tydzień 1 funkcje ad hoc, tydzień 2 błąd psuje trzy inne, miesiąc 1 refaktor bez zrozumienia, miesiąc 2 od nowa" loading="lazy"></a>
      <figcaption>Oś z mojej prezentacji „AI Agenci”, przerysowana na potrzeby tekstu.</figcaption>
      </figure>

      Agent nie jest tu winny. Bez specyfikacji generuje cokolwiek, a robi to szybko, więc w złą stronę też dojeżdża w godzinę.

      Do tego dochodzi zasada Pareto, czyli 80% efektu z 20% pracy. Agent bardzo szybko dowozi pierwsze 80%. Wspomniani już Patoarchitekci omawiają ten problem w tym samym odcinku 204 i wskazują, że kłopot zaczyna się przy pozostałych 20%: przy frameworkach i bibliotekach agent zrobi „te pierwsze 80%”, a resztę będziesz poprawiał i przeklinał <a class="ref" href="#zrodlo-1">[1]</a>. Kusi, żeby te 80% wydać jako produkt. Taki niedokończony produkt zemści się przy utrzymaniu, bo nikt nie wie, czego w nim brakuje, i nie da się go utrzymać.

      Cory Doctorow, pisarz i publicysta technologiczny, ma na podobne psucie się słowo: **enshittification**. Opisał nim, jak umierają platformy internetowe: najpierw są dobre dla użytkowników, potem wykorzystują użytkowników na korzyść klientów biznesowych, a na końcu wyciskają klientów biznesowych, żeby całą wartość zabrać dla siebie <a class="ref" href="#zrodlo-4">[4]</a>. U Doctorowa ktoś psuje platformę celowo, dla zysku. Niedokończone 80% psuje się bez niczyjej złej woli, ale efekt widzę podobny: każda szybka łatka dokleja się do kodu, którego nikt nie rozumie, i produkt z wydania na wydanie jest gorszy dla użytkownika. Doctorow pisze o tym w eseju „Code is a liability (not an asset)”: im dłużej system działa, tym więcej długu technicznego (piszę o nim niżej) w sobie niesie, a „AI can write code, but AI can't do software engineering” <a class="ref" href="#zrodlo-5">[5]</a>.

      <aside class="ramka ramka-ciekawostka">
      <p class="ramka-tytul">Ciekawostka</p>

      Słowo enshittification przyjęło się szybko. American Dialect Society wybrało je słowem roku 2023 <a class="ref" href="#zrodlo-6">[6]</a>, a australijski słownik Macquarie słowem roku 2024 <a class="ref" href="#zrodlo-7">[7]</a>. Polskim odpowiednikiem jest „gównowacenie”. Pod takim tytułem wydawnictwo Otwarte wydało w sierpniu 2026 przekład książki Doctorowa: „Gównowacenie. Jak cyfrowi giganci zmieniają nasz świat na gorsze” <a class="ref" href="#zrodlo-8">[8]</a>.

      </aside>

      Pracę z agentem, w której inżynier nadal pilnuje kodu, Willison nazwał **vibe engineeringiem** <a class="ref" href="#zrodlo-9">[9]</a>, a Kent Beck, twórca TDD (test-driven development: najpierw test, potem kod), augmented codingiem. Kod nadal pisze agent, ale Beck pilnuje kodu, jego złożoności, testów i ich pokrycia <a class="ref" href="#zrodlo-10">[10]</a>. Willison zauważa, że narzędzia AI wzmacniają wiedzę, którą inżynier już ma <a class="ref" href="#zrodlo-9">[9]</a>. Senior z agentem pracuje szybciej, a ktoś bez tej wiedzy szybciej produkuje problemy.

      | | Vibe coding | Podejście inżynierskie |
      |---|---|---|
      | Wymagania | w głowie i w kolejnych promptach | spisane, zanim agent zacznie |
      | Kod | nikt go nie czyta | czyta go człowiek albo bramka, zależnie od ryzyka |
      | Testy | jeśli agent sam je dopisze | warunek, bez którego zadanie nie jest skończone |
      | Kiedy ma sens | prototyp, jednorazowy skrypt, nauka | kod, który ktoś będzie utrzymywał |

      ### SDD to tylko część AI SDLC

      Z tego, co widzę, korporacje chcą teraz **spec-driven development (SDD)** i często to właśnie nazywają AI SDLC. W SDD najpierw powstaje specyfikacja, a kod z niej wynika. IBM definiuje SDD jako metodykę, w której szczegółowa specyfikacja powstaje i zostaje uzgodniona, zanim ruszy implementacja, i staje się jedynym źródłem prawdy o tym, co i jak budujemy <a class="ref" href="#zrodlo-11">[11]</a>.

      <aside class="ramka ramka-pojecie">
      <p class="ramka-tytul">Pojęcie: trzy poziomy SDD</p>

      Deepak Babu Piskala w raporcie technicznym na arXiv rozróżnia trzy poziomy SDD <a class="ref" href="#zrodlo-12">[12]</a>. W spec-first specyfikacja powstaje przed kodem. W spec-anchored żyje dalej razem z kodem i zmienia się z nim. W spec-as-source ludzie edytują tylko specyfikację, a kod generuje maszyna. Piskala wymienia też pułapki: przespecyfikowanie, gnicie specyfikacji, która przestaje pasować do kodu, i fałszywe poczucie bezpieczeństwa, bo zaliczony test specyfikacji nie gwarantuje poprawnego programu. Przy prototypach SDD bywa według niego przesadą.

      </aside>

      Narzędzi do SDD przybywa szybko. Spec Kit to zestaw poleceń od GitHuba, który prowadzi agenta od specyfikacji przez plan do listy zadań. Od publikacji w sierpniu 2025 zebrał ponad 157 tysięcy gwiazdek <a class="ref" href="#zrodlo-13">[13]</a>. Microsoft zrobił do niego po polsku moduł szkoleniowy, w którym tworzy się pliki `constitution.md`, `spec.md`, `plan.md` i `tasks.md` <a class="ref" href="#zrodlo-14">[14]</a>. AWS ma Kiro, edytor z agentem, który pracuje na specyfikacjach <a class="ref" href="#zrodlo-15">[15]</a>. SpecDD to framework open source na licencji Apache 2.0, który trzyma pliki `.sdd` obok kodu <a class="ref" href="#zrodlo-16">[16]</a>. Red Hat na konferencji QCon AI opowiadał o swoim agentowym SDLC, w którym korzysta m.in. z części Spec Kitu <a class="ref" href="#zrodlo-17">[17]</a>.

      Specyfikacja to dobry początek, ale obejmuje tylko pierwszą część cyklu: co budujemy i jak to sprawdzimy. Nie powie, kto przeczyta zmianę, czy agent nie wrzucił tokena do repo, jak wydać wersję z listą zależności ani co zrobić, gdy agent dociągnie paczkę, której nikt nie sprawdził. Odcinek 204 kończy się złośliwą puentą: „Jakbyś miał dobry proces, to byłeś już gotowy” <a class="ref" href="#zrodlo-1">[1]</a>. Agentów wpina się w proces, który już działa. Dlatego opisuję tu cały proces tworzenia oprogramowania z agentem, a przygotowanie specyfikacji jest jego częścią: SDD to kroki od 1 do 4, resztę zajmuje harness.

      ### Cykl w jednym akapicie

      Najpierw przygotowuję projekt: środowisko testowe, bramki i kontrakt dla agenta. Potem piszę dokumenty w trzech warstwach, luźno w duchu TOGAF. TOGAF to standard architektury korporacyjnej od The Open Group, który prowadzi architekturę od celów biznesu przez dane i aplikacje po technologię. Biorę z niego tylko podział na warstwy: każdy dokument ma swoje miejsce i wiadomo, z której decyzji wynika. Biznes mówi, co i po co. Rozwiązanie dokłada granice i standardy: wymagania niefunkcjonalne, decyzje architektoniczne i bezpieczeństwo. Technika mówi, jak to zbudować i jak sprawdzić. Wszystko spina **kontrakt**, czyli plik, który agent czyta na starcie każdej sesji. Dopiero wtedy rusza pętla: implementacja, weryfikacja, wydanie i utrzymanie. Dokumenty zmieniają się razem z kodem przez całe życie projektu.

      Pełny zestaw to kilkanaście dokumentów i może wyglądać na przesadę, zwłaszcza w małym projekcie. Zwracają się później. Agent zaczyna każdą sesję od zera i wie tylko to, co jest zapisane. Za pół roku, przy zmianie albo awarii, plan i decyzja architektoniczna mówią, dlaczego kod wygląda tak, a nie inaczej. To samo dotyczy kontraktów między usługami, czyli spisanych zasad, jak endpointy rozmawiają ze sobą: co wysyłają, co zwracają i jakie błędy zgłaszają. Agent, który zmienia jedną stronę, widzi wtedy, co zepsuje po drugiej. Arjun Iyer, szef firmy Signadot, która sprzedaje środowiska testowe, pisze, że większość zespołów nie ma jednego źródła prawdy o kontraktach między usługami, a typowy błąd w kodzie agenta to zmiana nazwy pola, której konsument nie przewidział <a class="ref" href="#zrodlo-18">[18]</a>. Bez spisanych kontraktów tę wiedzę trzeba odtwarzać z kodu, a to zabiera czas i człowiekowi, i agentowi.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-warstwy-kontrakt.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-warstwy-kontrakt.svg" alt="Trzy warstwy, biznes, rozwiązanie i technika, zbiegają się w jeden kontrakt, który zasila pętlę pisz, sprawdź, popraw" loading="lazy"></a>
      <figcaption>Trzy warstwy dokumentów zbiegają się w kontrakt, a kontrakt zasila pętlę. Numery kroków odsyłają do drugiej części tekstu.</figcaption>
      </figure>

      Nie każdy projekt potrzebuje wszystkich dokumentów. Dzielę je na trzy szczeble, a każdy wyższy zawiera niższe:

      | Szczebel | Kiedy | Co dochodzi |
      |---|---|---|
      | Maksimum | wiele usług, regulacje, dane wrażliwe, ryzyko krytyczne | kontrakty między usługami, model zagrożeń, wymagania regulacyjne i opis integracji, każdy scenariusz powiązany z testem, lista składników oprogramowania (SBOM, software bill of materials) przy każdym wydaniu |
      | Optimum | produkt, który ma żyć latami, albo praca zespołu | PRD, czyli dokument wymagań produktu, z zakresem pierwszej wersji, słownik dziedziny i scenariusze zachowania, wymagania niefunkcjonalne, decyzje architektoniczne (ADR) i opis stosu technologii, środowisko testowe stawiane jednym poleceniem |
      | Minimum | każdy projekt, także narzędzie wewnętrzne | problem i cel z kryterium sukcesu, plan zadania z kryteriami akceptacji, kontrakt dla agenta z definicją ukończenia, automatyczne bramki: testy, skan sekretów i skan zależności |

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-piramida-dokumentow.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-piramida-dokumentow.svg" alt="Piramida dokumentów: u podstawy minimum dla każdego projektu, wyżej optimum dla produktu na lata, na szczycie maksimum przy wielu usługach, regulacjach i ryzyku krytycznym" loading="lazy"></a>
      <figcaption>Im wyżej, tym mniej projektów potrzebuje danego szczebla. Każdy dokument opisuję w drugiej części tekstu (Poziom 2).</figcaption>
      </figure>

      ### Dlaczego dokumenty idą na początek

      Ludzie też wypełniają dziury domysłami. W odcinku 211 Łukasz dał Szymonowi do rozwiązania na żywo zadanie z własnego projektu: narzędzie do przeszukiwania logów firewalli. Szymon od początku zakładał, że będzie „full agentic”, czyli w całości oparte na agentach. Okazało się, że korzysta z niego człowiek, który odpala zapytania wtedy, kiedy czegoś potrzebuje. Łukasz odpowiedział mu trzema słowami: „i nie dopytałeś” <a class="ref" href="#zrodlo-19">[19]</a>.

      Agent robi to samo, tylko szybciej. Jeśli w dokumentach nie ma, kto jest użytkownikiem, założy jedno i zbuduje pod to cały system. Sam z siebie nie dopyta.

      Najczęściej brakuje wymagań niefunkcjonalnych. **Wymaganie funkcjonalne** mówi, co system robi, np. „użytkownik dodaje transakcję z klawiatury”. **Niefunkcjonalne** mówi, jaki system ma przy tym być: jak szybki, jak bezpieczny, jak łatwy do utrzymania i czy obsłuży go osoba z czytnikiem ekranu. Funkcje agent zbuduje, bo o nie prosisz. Wydajności, bezpieczeństwa, utrzymywalności i dostępności sam nie dopisze, jeśli nikt ich nie spisze.

      <aside class="ramka ramka-przyklad">
      <p class="ramka-tytul">Przykład: wymagania w aplikacji do budżetu domowego</p>

      | Funkcjonalne: co system robi | Niefunkcjonalne: jaki ma przy tym być |
      |---|---|
      | Użytkownik dodaje transakcję z klawiatury, bez myszy. | Wydajność: lista transakcji z całego roku otwiera się w mniej niż sekundę. |
      | Przelew między własnymi kontami nie liczy się jako wydatek. | Bezpieczeństwo: dane jednego gospodarstwa są niewidoczne dla innego. |
      | Import wyciągu z banku w pliku CSV. | Utrzymywalność: każda reguła liczenia budżetu ma test. |
      | Budżet miesięczny pokazuje, ile zostało w każdej kategorii. | Dostępność: każdy ekran da się obsłużyć czytnikiem ekranu. |

      Liczby i progi w prawej kolumnie są przykładowe. W prawdziwym projekcie ustala je biznes razem z zespołem.

      </aside>

      W tym samym odcinku 211 są też konkretne liczby. Szymon szacował, że ręczne uproduktowienie takiego narzędzia zajęłoby tydzień do dwóch. Łukaszowi z agentem zajęło 9 godzin razem z testami. Około 3 godzin poszło na ustalenie, jak to zrobić poprawnie, a pierwsza wersja była gotowa pół godziny po tym, jak było wiadomo, czego się chce <a class="ref" href="#zrodlo-19">[19]</a>.

      Piotr Gankiewicz, który rozwija Apache Iggy, platformę do strumieniowania wiadomości napisaną w Ruście, mówi to samo od strony infrastruktury: więcej czasu spędza na researchu i na jak najdokładniejszej specyfikacji niż na ręcznym pisaniu kodu <a class="ref" href="#zrodlo-20">[20]</a>. Swami Sivasubramanian z AWS opisał przebudowę silnika replikacji w Alf, usłudze blokad AWS, przez Kiro. Bez możliwości sprawdzenia wyników nadzorował agenta przez cztery noce, zanim zauważył problem, a ze specyfikacją i środowiskiem testowym około dwóch godzin <a class="ref" href="#zrodlo-18">[18]</a>.

      Narzędzia próbują łatać dziury w wymaganiach. Spec Kit ma polecenie `clarify` („doprecyzuj”), które zadaje do pięciu pytań o niedookreślone miejsca w specyfikacji i wpisuje odpowiedzi z powrotem do dokumentu <a class="ref" href="#zrodlo-21">[21]</a>. Tryby planowania w agentach robią coś podobnego. Pomaga to częściowo, bo agent pyta tylko o luki, które sam zauważy.

      ### Co musi istnieć przed pierwszą linią kodu

      W porządnym projekcie, zanim agent napisze pierwszą linię kodu, odhaczasz punkty jak na liście zakupów:

      <aside class="ramka ramka-lista">
      <p class="ramka-tytul">Lista kontrolna: przed pierwszą linią kodu</p>

      ☐ wymagania funkcjonalne i niefunkcjonalne, spisane i uzgodnione z biznesem (przykłady wyżej, kroki 1 i 2)\
      ☐ decyzje architektoniczne zapisane jako ADR, czyli krótkie notatki: co zdecydowaliśmy i dlaczego (krok 2)\
      ☐ kontrakty między usługami, jeśli system ma ich więcej niż jedną (w kroku 2 to część integracji)\
      ☐ środowisko testowe stawiane jednym poleceniem (krok 0)\
      ☐ bramki w CI, czyli automatycznym potoku budowania i testów, które blokują zmianę: testy, lint, skan sekretów i skan zależności (krok 0)\
      ☐ kontrakt dla agenta z definicją ukończenia, czyli warunkami, kiedy zadanie jest skończone (krok 4)

      </aside>

      Wygląda na dużo. Większość z tego robi się raz na projekt i potem tylko utrzymuje. Szczegóły i listę kontrolną daję w poziomie 2.

      ### Szybciej, ale czy lepiej

      Twardych danych jest mniej, niż sugerują nagłówki, i wskazują różne kierunki.

      Organizacja badawcza METR zrobiła w 2025 roku eksperyment z losowaniem: 16 doświadczonych programistów open source i 246 prawdziwych zadań. Z AI zadania trwały o 19% dłużej, a uczestnicy po badaniu nadal byli przekonani, że AI przyspieszyło ich o 20% <a class="ref" href="#zrodlo-22">[22]</a>. Samo 19% jest już nieaktualne, METR pisze to wprost na stronie badania. W kolejnej rundzie, opisanej w lutym 2026, surowe wyniki wskazują raczej na przyspieszenie, ale przedziały niepewności obejmują zero. METR uważa ten wynik za niepewny i prawdopodobnie zaniżony, bo część programistów nie chce pracować bez AI i rezygnuje z badania albo nie zgłasza części zadań <a class="ref" href="#zrodlo-23">[23]</a>. Z METR zapamiętuję więc rozjazd między odczuciem a pomiarem.

      DORA, program badawczy Google o skuteczności zespołów dostarczających oprogramowanie, w raporcie za 2024 rok oszacowała, że wzrostowi adopcji AI o 25% towarzyszy spadek przepustowości dostarczania o 1,5%, a stabilności o 7,2% <a class="ref" href="#zrodlo-24">[24]</a>. Rok później przepustowość rosła już razem z adopcją AI, ale stabilność nadal spadała. DORA podsumowała to tak: AI wzmacnia to, co już jest w zespole, i nie naprawia tego, co nie działa <a class="ref" href="#zrodlo-25">[25]</a>.

      GitClear, który sprzedaje narzędzia do analizy kodu, policzył w raporcie z 2026 roku, że udział kodu kopiowanego w zmienionych liniach wzrósł z 9,4% w 2022 do 15,7% w pierwszej połowie 2026, a kodu przenoszonego, czyli przybliżenia refaktoryzacji, spadł z 21% do 3,8% <a class="ref" href="#zrodlo-26">[26]</a>. Metoda jest przybliżona, ale kierunek pasuje do osi z prezentacji.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-twarde-dane.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-twarde-dane.svg" alt="Trzy wykresy słupkowe: METR 2025, odczucie minus 20% czasu, pomiar plus 19%; DORA 2024, na 25% wzrostu adopcji AI przepustowość minus 1,5%, stabilność minus 7,2%; GitClear, od 2022 do 2026 kod kopiowany z 9,4% do 15,7%, przenoszony z 21% do 3,8%" loading="lazy"></a>
      <figcaption>Liczby z METR, DORA i GitClear, każda w swojej skali. W METR z 2025 roku ważny jest rozjazd odczucia i pomiaru, samo 19% jest już nieaktualne.</figcaption>
      </figure>

      Skoro AI wzmacnia to, co zastaje, trzeba mu zostawić dobre rzeczy do wzmacniania: jasne wymagania, testy i bramki.

      ### Dług techniczny rośnie szybciej

      **Dług techniczny** to skróty w kodzie, które dziś przyspieszają pracę, a potem kosztują przy każdej zmianie. Dane GitClear sugerują, że z AI zaciąga się go szybciej. Moim zdaniem AI amplifikuje wszystko, co zastaje, i dług techniczny też. DORA mówi to samo o zespołach <a class="ref" href="#zrodlo-25">[25]</a>. W kodzie wygląda to tak, że agent powiela istniejące skróty, bo bierze je za wzór, więc każdy niespłacony dług rośnie szybciej niż przy pracy ręcznej. Praktyczną odpowiedź znalazłem u Dominika Szczepaniaka, programisty backendu (senior software engineer w CKSource), którego bloga czytam. W tekście „Dług technologiczny w dobie AI” zauważa, że drobny dług, jak brakujące testy czy duplikacja, da się teraz spłacić jednym albo kilkoma promptami, więc nie ma powodu go zostawiać. Groźniejszy robi się dług architektoniczny, bo tempo pracy z AI mnoży skutki złej decyzji. Jako lekarstwo podaje ADR, który przy zaciąganiu długu zawiera też plan jego spłaty, a ADR albo RFC, czyli propozycję zmiany do dyskusji, radzi pisać przed implementacją <a class="ref" href="#zrodlo-27">[27]</a>.

      W jednym z odcinków Szymon z Patoarchitektów proponuje, żeby agent pisał kod „krótkowzroczny”, bez zgadywania, co będzie za rok, a mniej więcej raz na pięć iteracji robił refaktor, bo wtedy wymagania są już znane. Łukasz ma regułę na to, ile złożoności dopuścić: „zastanów się, co będzie, jak ci każą to utrzymywać” <a class="ref" href="#zrodlo-1">[1]</a>. Proponuję dwa tory. Drobny dług spłacam od razu, bo to jeden albo kilka promptów. Dług architektoniczny zapisuję w ADR z planem spłaty (krok 2) i wracam do niego przy utrzymaniu (krok 13).

      ### Dwa zarzuty

      Pierwszy zarzut brzmi: „wraca waterfall”, czyli stary model, w którym najpierw miesiącami pisze się dokumentację, a dopiero potem kod. Birgitta Böckeler z Thoughtworks w tekście o narzędziach do spec-driven development wytyka, że jeden ciężki proces nie pasuje do małych zmian, a rozwlekłe pliki markdown trudno się przegląda. Pisze, że woli przeglądać kod niż te wszystkie markdowny <a class="ref" href="#zrodlo-28">[28]</a>. Zgadzam się. Dokumenty, o których piszę, są krótkie i zmieniają się w pętli. W Kalecie od zapisania planu do jego archiwizacji po merge'u mija mediana jednego dnia. To notatka do jednego zadania, a nie kwartalna specyfikacja.

      GitHub na swojej konferencji Universe 2026 pokazał nieliniowe agentowe SDLC, w którym na każdym etapie wraca się do biznesu i feedbacku. Łukasz i Szymon nazwali to nowym Scrumem i dorzucili zdanie, które zapamiętałem: nie mamy wymagań, jak zawsze, ale pojawia się agent, który pomoże nam nie mieć ich dalej <a class="ref" href="#zrodlo-29">[29]</a>. Agent nie zastąpi ustaleń, najwyżej przykryje to, że ich nie ma.

      Drugi zarzut: „kod jest tani, najpierw zróbmy prototyp”. Zgoda, to dobra praktyka. Szybki prototyp i sprawdzenie pomysłu liczbami przed optymalizacją zmieniają pracę produktową <a class="ref" href="#zrodlo-30">[30]</a>. Prototyp też jest jednak dokumentem. Odpowiada na pytanie, a potem trafia do kosza albo staje się specyfikacją wersji, która zostanie. Prototyp wydany jako produkt to te same niedokończone 80% z zasady Pareto.

      Oba zarzuty kończą się w tym samym miejscu. Kod pisze agent, a praca ludzi przesuwa się w stronę dokumentów: wymagań, decyzji i planów, z których agent korzysta. Razem z pracą przesuwają się koszty.

      ### Co z tego wynika dla firmy

      Koszt przesuwa się w cztery miejsca:

      - **Decyzje na początku.** Ktoś musi spisać, co budujemy i w jakich granicach. Robi to osoba, która rozumie biznes i system. Agent może jej najwyżej pomóc.
      - **Przygotowanie projektu.** Środowisko testowe, bramki i kontrakt dla agenta robi się raz na projekt i potem utrzymuje.
      - **Weryfikacja każdej zmiany.** Agent produkuje więcej zmian, niż zespół zdąży przeczytać. Im wyższe ryzyko aplikacji, tym więcej uwagi człowieka na zmianę.
      - **Utrzymanie.** Aktualizacje zależności, modeli i samych narzędzi agenta trwają też po wydaniu.

      Najwyraźniej widać to przy weryfikacji. Rozmówcy Anthropic, firmy, która robi modele Claude, w 66 wywiadach w 58 firmach-klientach wymieniali przegląd wyników AI jako jedno z wąskich gardeł. Największą wartość dawały im wdrożenia połączone z reorganizacją pracy. Próba nie jest reprezentatywna <a class="ref" href="#zrodlo-31">[31]</a>.

      Uwagi człowieka nie starczy na wszystko. Kto zatwierdza każdą zmianę, w końcu klika „approve” bez czytania.

      <aside class="ramka ramka-badania">
      <p class="ramka-tytul">Co mówią badania</p>

      Badacze pracy z automatyką opisują to od dziesięcioleci. Raja Parasuraman i Dietrich Manzey zebrali w 2010 roku badania nad **automation bias**, czyli nadmiernym poleganiem na podpowiedzi automatu. Ulegają mu i nowicjusze, i eksperci, a szkolenia ani instrukcje mu nie zapobiegają <a class="ref" href="#zrodlo-32">[32]</a>. W przeglądzie 74 badań, głównie z ochrony zdrowia, lekarze w jednym z eksperymentów w 6% przypadków porzucali własną, poprawną decyzję na rzecz błędnej podpowiedzi systemu <a class="ref" href="#zrodlo-33">[33]</a>. Podobnie jest z alarmami: według przeglądu badań od 72% do 99% alarmów klinicznych to alarmy fałszywe, więc personel przestaje na nie reagować <a class="ref" href="#zrodlo-34">[34]</a>.

      </aside>

      Firma doradcza BCG opisała w Harvard Business Review „brain fry”, czyli zmęczenie psychiczne od używania albo nadzorowania narzędzi AI ponad możliwości poznawcze człowieka. Ankietowani, którzy go doświadczyli, robili więcej błędów, czuli przeciążenie decyzjami, czyli decision fatigue (to wynik ankiety, a nie pomiaru), i częściej myśleli o odejściu z pracy <a class="ref" href="#zrodlo-35">[35]</a>. Zespół z UC Berkeley Haas przez osiem miesięcy obserwował firmę technologiczną, która zatrudnia około 200 osób. Z AI ludzie brali na siebie więcej pracy, czuli się bardziej zabiegani i trudniej im było się odłączyć. Według zespołu ciągłe przełączanie się i mniej czasu na odpoczynek z czasem mogą psuć osąd i zwiększać liczbę błędów <a class="ref" href="#zrodlo-36">[36]</a>. Do tego dochodzi wypalenie zawodowe. Analitycy SOC, czyli zespołów, które monitorują alarmy bezpieczeństwa, opisali, że żmudne sprawdzanie alarmów prowadzi do wypalenia, a w końcu do znieczulenia na nie <a class="ref" href="#zrodlo-37">[37]</a>. Moim zdaniem przy ciągłym przeglądaniu zmian od agenta wypalenie przychodzi szybciej niż przy zwykłym programowaniu. Skoro uwagi człowieka nie starczy na wszystko, przy narzędziu wewnętrznym albo prostej aplikacji człowiek nie musi oglądać każdej zmiany, wystarczą bramki i przegląd wyniku. Tam, gdzie na szali jest zdrowie albo życie ludzi, ryzyko ma być ponoszone świadomie: ktoś je nazywa, ocenia i podpisuje się pod decyzją.

      Do tych czterech miejsc dochodzi bezpieczeństwo. Agent instaluje paczki i rozszerzenia od obcych ludzi, a atakujący rejestrują nawet nazwy paczek, które modele zmyślają <a class="ref" href="#zrodlo-38">[38]</a>. W poziomie 2 piszę o sekretach i zależnościach, a zabezpieczeniu całego procesu poświęcę osobny tekst.

      ### Od czego zacząć

      W odcinku 210 Patoarchitektów Łukasz i Szymon mówią coś, z czym się zgadzam: jeśli zespół nie ma działającego CI ani sensownej analizy statycznej, rozmowa o harnessie dla agentów nie ma sensu <a class="ref" href="#zrodlo-30">[30]</a>. Dlatego zaczynałbym w tej kolejności, a jeśli fundamentu nie ma, od niego:

      <aside class="ramka ramka-lista">
      <p class="ramka-tytul">Lista kontrolna: od czego zacząć</p>

      ☐ 1. Środowisko testowe jednym poleceniem i CI, które blokuje czerwoną zmianę (krok 0)\
      ☐ 2. Skan sekretów i zależności (kroki 11 i 13)\
      ☐ 3. Kontrakt dla agenta z definicją ukończenia (krok 4)\
      ☐ 4. Projekt pilotażowy: problem, wymagania, pierwsze ADR (kroki 1 i 2)\
      ☐ 5. Klasy ryzyka: od samych bramek po ryzyko przyjęte na piśmie (krok 9)\
      ☐ 6. Małe plany, w których kryteria akceptacji są poleceniami (kroki 3 i 6)\
      ☐ 7. Od pierwszego dnia: liczba prób i koszt na ukończony plan (poziom 3, „Co mierzyć”)

      </aside>

      ### Kaleta w kilku zdaniach

      Kaleta to aplikacja do budżetu domowego, którą piszę sam od marca 2026, w Pythonie, z bazą PostgreSQL. Interfejs powstał w NiceGUI (bibliotece do budowania interfejsu w Pythonie), a od grudnia 2026 przenoszę go ekran po ekranie na Vue (framework JavaScriptu do interfejsów w przeglądarce). Rdzeń jest open source na licencji AGPL-3.0 <a class="ref" href="#zrodlo-39">[39]</a>. Prawie cały kod powstał z agentami, więc projekt dorobił się pełnego zestawu dokumentów i harnessu. Na wersji 0.11.0, którą przeglądałem do tego tekstu, było to 39 decyzji architektonicznych (ADR), 247 planów, z czego 218 w archiwum, 563 scenariusze zachowania, 12 subagentów, czyli pomocniczych agentów z wąskimi zadaniami, i bramka, która ocenia, czy agent skończył pracę.

      Kaleta to przykład, a nie wzorzec, i przy okazji moje pole do testów. To projekt jednej osoby, więc przy części rzeczy odpowiedź brzmi „nie warto”. Pokazuję prawdziwe pliki, bo na nich widać, co działa, a co się zestarzało.
  - name: "Nurkowanie"
    audience: "Dla zespołu, który już pracuje z agentami i chce poukładać cały cykl, od pomysłu do utrzymania"
    body: |
      Idę w kolejności, w jakiej to robię. Krok zero to przygotowanie projektu. Kroki od 1 do 4 to dokumenty i kontrakt. Krok 5 łączy obie części, bo dokumenty żyją dalej po starcie. Kroki od 6 do 14 to pętla w harnessie, od pierwszej linii kodu po utrzymanie i sprawdzanie cudzych paczek. Każdy krok kończy się ramką „Do zapamiętania”. Razem dają zestaw wytycznych, który można przenieść do kontraktu dla agenta, czyli pliku, który agent czyta na starcie sesji (krok 4).

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-os-krokow.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-os-krokow.svg" alt="Oś z krokami od 0 do 14: krok 0 fundament, klamra nad krokami 1–4 dokumenty i kontrakt, klamra nad krokami 6–14 pętla w harnessie, krok 5 połączony przerywaną linią z całym cyklem" loading="lazy"></a>
      <figcaption>Kroki z tego poziomu na jednej osi. Dokumenty z kroków 1–4 nie kończą się na starcie, o tym jest krok 5.</figcaption>
      </figure>

      ### 0. Przygotowanie projektu: fundament i część zmienna

      Zanim agent napisze pierwszą linię, projekt potrzebuje fundamentu, który wygląda tak samo w każdym projekcie, i części zmiennej, dobranej do języka i do tego, co budujemy.

      Fundament to to samo, co obowiązywało w dobrych zespołach ludzi:

      - środowisko testowe, które stawiam jednym poleceniem i które daje ten sam wynik u mnie, u agenta i w CI (automatycznym potoku budowania i testów);
      - bramki weryfikujące: lint (automatyczne sprawdzanie stylu i typowych błędów), sprawdzanie typów, testy, skan sekretów i skan zależności;
      - definicja ukończenia, czyli spisane warunki, kiedy zadanie jest skończone;
      - ochrona gałęzi głównej i review przed merge'em, czyli włączeniem zmiany do gałęzi głównej;
      - CI, które blokuje zmianę, a nie tylko o niej raportuje.

      Nic z tego nie jest nowe. W odcinku 210 Patoarchitektów Łukasz i Szymon mówią, że Extreme Programming z 1996 roku zostaje aktualne w całości, a kto umie pracować z ludźmi, ten umie pracować z agentami <a class="ref" href="#zrodlo-30">[30]</a>. Simon Willison, programista piszący od lat o narzędziach AI, wymienia prawie tę samą listę jako to, co sprawia, że agenci działają: testy, plan przed kodem, dokumentacja, kontrola wersji, CI, lintery, code review i ręczne testy <a class="ref" href="#zrodlo-9">[9]</a>. Agent podnosi stawkę, bo pisze szybciej, niż człowiek przeczyta. Bez bramek błędy przechodzą hurtem.

      Anthropic, firma, która robi modele Claude, w dobrych praktykach dla Claude Code, swojego agenta do kodowania w terminalu, dzieli instrukcje na dwa rodzaje. `CLAUDE.md`, plik z instrukcjami, który agent czyta na starcie, jest na wytyczne. Reguły bez wyjątków idą do hooków, czyli skryptów uruchamianych automatycznie przy akcjach agenta, reguł blokujących i ustawień zarządzanych <a class="ref" href="#zrodlo-40">[40]</a>. Przykładam to do fundamentu: jeśli coś ma się dziać zawsze, wymuszam to narzędziem, bo sam zapis w pliku nie wystarczy.

      <aside class="ramka ramka-pojecie">
      <p class="ramka-tytul">Pojęcie: harness</p>

      Harness agenta w wąskim znaczeniu to program, w którym agent działa i woła narzędzia, np. Claude Code. W reszcie tekstu „harness” znaczy szerzej: cały zestaw bramek i sprawdzeń wokół agenta.

      </aside>

      Sam harness agenta, w tym wąskim znaczeniu, to też wybór na lata. Grupa TAG Developer Experience w CNCF, fundacji, która opiekuje się m.in. Kubernetesem, porównała osiem harnessów CLI, od Claude Code i Codexa po OpenCode i Copilot CLI. Wniosek: ani open source, ani obsługa wielu modeli nie gwarantują neutralności wobec dostawcy. Autorzy rozdzielają też trzy cechy, które łatwo pomylić: pracę bez interfejsu, pracę bez zatwierdzeń i izolację <a class="ref" href="#zrodlo-41">[41]</a>. Przed wyborem warto zapytać, od czego zależymy i jak trudno to wymienić.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie środowisko testowe to jeden skrypt, `scripts/verify.sh`, który kończy się napisem `VERIFY OK` albo błędem pierwszego nieudanego kroku. Te same narzędzia, w tych samych wersjach z `uv.lock`, działają w hookach pre-commit (uruchamianych przy każdym commicie) i w CI <a class="ref" href="#zrodlo-42">[42]</a>.

      </aside>

      Część zmienna zależy od dwóch rzeczy. Pierwsza to język: inaczej pilnuje się kodu w Javie, inaczej w Pythonie, a jeszcze inaczej w Ruście. Tabelę narzędzi dla pięciu języków daję w kroku 8. Druga to rodzaj projektu. Do fundamentu dochodzą wtedy takie bramki:

      | Co kodujemy | Co dochodzi ponad fundament |
      |---|---|
      | Aplikacja webowa albo API | testy kontraktowe API, skan dynamiczny działającej aplikacji (np. skanerem ZAP), testy uprawnień, sprawdzanie migracji bazy |
      | Biblioteka albo paczka | stabilność publicznego API i wykrywanie zmian łamiących, podpis i pochodzenie wydań |
      | Narzędzie CLI | testy na kilku systemach operacyjnych, obsługa sekretów w plikach konfiguracyjnych |
      | Dane i modele ML | wersjonowanie danych, testy jakości danych, ewaluacje modelu po każdej zmianie |
      | Infrastruktura jako kod | plan przed zastosowaniem zmian, polityki zapisane jako kod, skan błędnej konfiguracji, środowisko podglądowe |
      | System wyższego ryzyka (pieniądze, zdrowie, sterowanie) | człowiek oceniający każdą zmianę, ślad audytowy, testy własności i symulacja |

      <aside class="ramka ramka-lista">
      <p class="ramka-tytul">Lista kontrolna: nowe repozytorium</p>

      Przy każdym nowym repozytorium przechodzę tę listę:

      ☐ Środowisko testowe stawiane jednym poleceniem.\
      ☐ Bramki lokalne (pre-commit) i te same bramki w CI.\
      ☐ Skan sekretów przy każdym commicie i na całej historii.\
      ☐ Skan zależności i automatyczne aktualizacje.\
      ☐ Definicja ukończenia spisana w kontrakcie dla agenta.\
      ☐ Ochrona gałęzi głównej i review proporcjonalne do ryzyka.\
      ☐ Bramki wynikające z języka i rodzaju projektu (tabela wyżej i krok 8).\
      ☐ Lista plików, których agent nie może zmieniać sam.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Środowisko testowe stawiaj jednym poleceniem, a te same bramki uruchamiaj lokalnie i w CI. CI ma blokować zmianę, a nie tylko o niej raportować.

      </aside>

      ### 1. Biznes: co i po co

      Warstwa biznesowa zbiera wymagania funkcjonalne, czyli to, co system ma robić. Niefunkcjonalne dochodzą w kroku 2.

      Biznes często przychodzi z gotowym rozwiązaniem. Zamiast „mamy chaos w kontach” mówi „zróbcie ekran z trzema kolumnami”. Jako materiał wejściowy to w porządku, ale dokument biznesowy zapisuje problem. Wtedy agent może zaproponować coś lepszego niż trzy kolumny, a ja mam kryterium, po którym ocenię jego propozycję.

      W tej warstwie są:

      - Problem i cel: dla kogo, po co i jak poznam, że się udało.
      - PRD (product requirements document, dokument wymagań produktu) i zakres MVP: co wchodzi do pierwszej wersji i co do niej nie wchodzi.
      - Język dziedziny, czyli słowa, których używa biznes, z definicjami. To pomysł z Domain-Driven Design Erica Evansa <a class="ref" href="#zrodlo-43">[43]</a>: model dziedziny ma być wspólnym językiem programistów i ekspertów, a duże modele dzieli się na ograniczone konteksty <a class="ref" href="#zrodlo-44">[44]</a>. Dzięki temu agent nie zgaduje, czy „konto” znaczy konto bankowe, czy konto użytkownika.
      - Scenariusze zachowania: Given/When/Then z BDD (behaviour-driven development, opisywania zachowania systemu przykładami), które Dan North opisał w 2006 roku jako wspólny język dla analizy <a class="ref" href="#zrodlo-45">[45]</a>.

      Co do formy scenariuszy, w odcinku 210 Patoarchitektów słychać argument, że BDD wymyślono dla deterministycznej maszyny, a agentowi wystarczy markdown, w którym scenariusze i tak da się zapisać <a class="ref" href="#zrodlo-30">[30]</a>. Kaleta tak robi: scenariusze w składni Gherkin (czyli właśnie Given/When/Then), ale w zwykłym pliku markdown, bez plików `.feature` i bez runnera.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie warstwa biznesowa to trzy miejsca <a class="ref" href="#zrodlo-46">[46]</a>:

      - `.ai/prd.md`, na wersji 0.11.0 krótki PRD na 34 linie. Opisuje problem: chaos przy wielu kontach i przelewach wewnętrznych. Jedno z trzech kryteriów sukcesu to szybkie dodanie transakcji z klawiatury. Poza zakresem wymienia inwestycje, synchronizację z bankiem przez PSD2 (unijną dyrektywę o usługach płatniczych, która otwiera konta bankowe dla zewnętrznych aplikacji) i podatki.
      - `.ai/mvp.md`, plan MVP w sześciu fazach. Jedno zdanie z niego to kontrakt w wersji zero: „Agents should implement these phases sequentially, asking for user review after completing each phase.”
      - `docs/bdd.md`, na wersji 0.11.0 prawie 5,9 tysiąca linii scenariuszy. Każdy ma nad sobą identyfikator i tag, np. `KAL-TXN-001 @automated`. Tagi mówią o stanie: 455 scenariuszy jest zautomatyzowanych, 81 sprawdzanych ręcznie, 13 zaplanowanych, 14 usuniętych. Tag `@planned` plik opisuje jako backlog produktu w wykonywalnej formie. Scenariusze idą według rytmu pracy użytkownika (codzienne wpisy, cykl miesięczny, cykl roczny), a nie według ekranów.

      Tu dokumenty rozjechały się z produktem. Oba pliki w `.ai/` miały jeden commit, z 8 marca. W tym czasie produkt dostał tryb hostowany, wielu członków gospodarstwa i szyfrowanie, a `mvp.md` nadal mówił o SQLite, którą później usunęła jedna z decyzji architektonicznych. Bieżący opis produktu przeniósł się do roadmapy i `docs/product/`. Poprawka była prosta: `mvp.md` dostał baner „dokument historyczny”, a PRD nową sekcję o tym, co produkt ma dziś <a class="ref" href="#zrodlo-47">[47]</a>.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Zapisuj problem, a nie gotowe rozwiązanie: dla kogo, po co i po czym poznasz sukces. Słowa dziedziny zdefiniuj, a zachowanie opisz scenariuszami Given/When/Then.

      </aside>

      ### 2. Rozwiązanie: granice i standardy

      Z wymagań biznesowych powstaje rozwiązanie ze standardami. Tu wchodzą wymagania niefunkcjonalne, standaryzacja (stos, konwencje, sposób wdrażania), decyzje architektoniczne, bezpieczeństwo i prywatność, wymagania regulacyjne i integracje.

      Podział na biznes, rozwiązanie i technikę biorę luźno z TOGAF, frameworku architektury korporacyjnej od The Open Group. W TOGAF 10 fazy cyklu ADM (metody tworzenia architektury) to m.in. architektura biznesowa (B), architektura systemów informacyjnych (C, czyli dane i aplikacje) i architektura technologiczna (D) <a class="ref" href="#zrodlo-48">[48]</a>. „Solution architecture” TOGAF definiuje jako opis jednej wydzielonej operacji biznesowej i tego, jak wspiera ją IT. Osobną fazą to nie jest <a class="ref" href="#zrodlo-49">[49]</a>. Dlatego piszę „w duchu TOGAF”, a nie „według TOGAF”.

      Wymagania niefunkcjonalne opisują cechy systemu: wydajność, bezpieczeństwo, utrzymywalność i podobne. Bez nich agent zbuduje działające funkcje, które nie spełnią reszty oczekiwań. Dobrym katalogiem jest ISO/IEC 25010:2023, międzynarodowa norma jakości oprogramowania. Model jakości produktu ma tam dziewięć cech: przydatność funkcjonalna, wydajność, kompatybilność, zdolność interakcji (dawniej użyteczność), niezawodność, bezpieczeństwo (security), utrzymywalność, elastyczność (dawniej przenaszalność) i nowa cecha, bezpieczeństwo użytkowania (safety) <a class="ref" href="#zrodlo-50">[50]</a> <a class="ref" href="#zrodlo-51">[51]</a>. Nie opisuję wszystkich. Przechodzę listę i zapisuję te, które w projekcie coś znaczą.

      Bezpieczeństwo w tej warstwie zaczyna się od modelowania zagrożeń. W Microsoft SDL (Security Development Lifecycle, procesie bezpiecznego wytwarzania oprogramowania) to punkt 3 z 10 <a class="ref" href="#zrodlo-52">[52]</a>. Kamil Jarosiński z Securitum tłumaczy na szkoleniu Sekurak.Academy „Praktyczne wprowadzenie do modelowania zagrożeń”, że wartość bierze się z momentu: kilka godzin pracy zespołu, zanim powstanie pierwsza linijka kodu, kosztuje wielokrotnie mniej niż wykrycie wadliwej architektury na końcu. Za górną granicę zespołu do modelowania podaje 5–6 osób <a class="ref" href="#zrodlo-53">[53]</a>.

      Decyzje zapisuję jako ADR, Architecture Decision Record. Format opisał Michael Nygard w 2011 roku: tytuł, kontekst, status, decyzja, konsekwencje <a class="ref" href="#zrodlo-54">[54]</a>. Popularny szablon w markdownie to MADR (Markdown Architectural Decision Records), obecnie w wersji 4.0.0 <a class="ref" href="#zrodlo-55">[55]</a>. Agent dobrze podpowiada ryzyka i opcje, ale jak zauważyli Łukasz i Szymon, mówi „to zależy” i nie mówi, od czego <a class="ref" href="#zrodlo-30">[30]</a>. Wybór i uzasadnienie zostają po stronie człowieka, a ADR je zapisuje.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie warstwa rozwiązania to:

      - `docs/adr/`, na wersji 0.11.0 39 decyzji, każda w osobnym pliku ze statusem, i indeks w `docs/architecture.md`;
      - `docs/tech-stack.md` z wyborami technologii i referencją konfiguracji;
      - `docs/privacy.md`, czyli co jest szyfrowane, co widzi operator, co zostaje jawne celowo i dlaczego. To wymaganie niefunkcjonalne zapisane językiem użytkownika;
      - `docs/security/README.md`, katalog kontroli bezpieczeństwa w trzech grupach: bez uruchamiania aplikacji, na działającej instancji i ręcznie przed wydaniem.

      W tej warstwie najczęściej psuje się ADR, który rozjechał się z kodem. Sprawdziłem sześć decyzji Kalety z kodem na wersji 0.11.0. Dwie były w pełni aktualne, jedna częściowo, a trzy miały nieaktualny status. ADR-3 („MVC plus warstwa serwisów”) nadal miał status „accepted”, choć ADR-32 usunął warstwę kontrolerów i katalogu `controllers/` już nie było. ADR-35 i ADR-39 były wdrożone w całości, a nadal miały status „proposed”. W obu przypadkach kod wyprzedził dokumentację.

      Lepiej trzymała się ADR-32. Mówi, że widoki wołają serwisy bezpośrednio, a import-linter, narzędzie pilnujące, które moduły mogą importować które, w `pyproject.toml` wymusza to przy każdym pushu i w CI. Gdy decyzję sprawdza narzędzie, jej złamanie od razu wywraca build. Decyzja zapisana tylko prozą rozjeżdża się po cichu. Narzędzie nie zauważy jednak, że zmieniła się sama decyzja. W grudniu 2026 przyjąłem [ADR-42](https://github.com/DawidAdamski/kaleta/blob/ffd0e997ce77bd741ba349b56617fe32815ef0c6/docs/adr/042-vue-spa-replaces-nicegui.md), według której nowy interfejs w Vue rozmawia tylko z API, a ADR-32 pod koniec grudnia nic o tym jeszcze nie mówiła.

      Poprawki weszły w PR #471 (pull request, czyli zgłoszeniu zmiany do włączenia): ADR-3 ma status „superseded” z linkami w obie strony, ADR-35 i ADR-39 są „accepted” z datami, ADR-8, wcześniej aktualna tylko częściowo, opisuje dzisiejszy stan <a class="ref" href="#zrodlo-47">[47]</a>. Automatycznego strażnika świeżości przy 39 plikach nie budowałem. Checklista przeglądu, czyli lista pytań, według której recenzent AI ocenia PR, dostała za to pytanie, czy zmiana zmienia decyzję z istniejącego ADR <a class="ref" href="#zrodlo-56">[56]</a>.

      </aside>

      | Gdzie trzymać ADR | Plusy | Minusy |
      |---|---|---|
      | W repozytorium, obok kodu | • agent czyta go jak każdy plik<br>• zmiana decyzji idzie w tym samym PR co kod<br>• historia w gicie | • ludzie spoza zespołu technicznego rzadko tam zaglądają<br>• status trzeba pilnować ręcznie albo checklistą |
      | W narzędziu do dokumentacji (wiki, Confluence) | • wygodne dla biznesu i architektów<br>• łatwe wyszukiwanie i komentarze | • agent potrzebuje dodatkowego dostępu (np. przez MCP, protokół łączenia agenta z narzędziami)<br>• decyzja i kod zmieniają się osobno, więc rozjazd jest prawie pewny |

      Przy pracy z agentem wybieram repozytorium, bo dokumentu z wiki agent bez dodatkowego dostępu nie przeczyta.

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Wymagania niefunkcjonalne wybierz z katalogu ISO 25010 i spisz te, które w projekcie coś znaczą. Każdą decyzję zapisz jako ADR, a najważniejsze niech sprawdza narzędzie, bo decyzja zapisana tylko prozą rozjedzie się z kodem.

      </aside>

      ### 3. Technika: jak i jak sprawdzić

      Ostatnia warstwa to technika. Tu są specyfikacja i plan konkretnego zadania, testy jako specyfikacja i kontrakt narzędzi, z których korzysta system.

      Testy jako specyfikacja to TDD (test-driven development: najpierw test, potem kod), które Kent Beck opisał w 2002 roku <a class="ref" href="#zrodlo-57">[57]</a>. Przy agentach ta technika dostaje nową rolę. Beck w tekście „Augmented Coding: Beyond the Vibes” opisuje, jak narzuca agentowi w instrukcjach rytm TDD: jeden czerwony test, minimum kodu, refaktor, osobne commity dla zmian struktury i zachowania <a class="ref" href="#zrodlo-10">[10]</a>. Test napisany przed kodem trzyma oczekiwania w miejscu, więc agent nie dopasuje ich do tego, co akurat napisał.

      Narzędzia do spec-driven development (SDD, pracy, w której kod wynika ze specyfikacji) układają tę warstwę po swojemu. Spec Kit, zestaw poleceń od GitHuba dla agentów, ma sekwencję od konstytucji projektu przez specyfikację, plan i zadania po implementację, a od czerwca 2026 także polecenie `converge`, które porównuje kod ze specyfikacją i dopisuje brakującą pracę jako nowe zadania <a class="ref" href="#zrodlo-13">[13]</a>. Kiro, edytor z agentem od AWS, trzyma każdą specyfikację w trzech plikach: wymagania, projekt i zadania <a class="ref" href="#zrodlo-15">[15]</a>. Red Hat na konferencji QCon AI opowiadał o agentowym SDLC, w którym korzysta m.in. z części Spec Kitu. Osobny agent rozbił tam 12 przerośniętych zgłoszeń na 44 dobrze określone <a class="ref" href="#zrodlo-17">[17]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie warstwa techniczna to plany w `docs/plans/`. Szablon ma metadane (identyfikator, obszar, nakład pracy, status, odniesienie do roadmapy) i sekcje: intencja, zakres razem z tym, czego plan nie obejmuje, kryteria akceptacji, punkty styku z kodem, otwarte pytania i notatki z implementacji <a class="ref" href="#zrodlo-58">[58]</a>. Każde kryterium akceptacji to wykonywalne polecenie w backtickach. To, czego nie da się sprawdzić automatycznie, dostaje znacznik `[manual]`. Plik szablonu podaje powód: „The first restyle pass left all fifteen comparisons `[manual]`; none was ever made.” Przy pierwszym podejściu do nowego wyglądu aplikacji nikt nie zrobił żadnego z piętnastu ręcznych porównań.

      Drugi element to `scripts/spec_coverage.py`. Skrypt czyta scenariusze z `docs/bdd.md`, zbiera z testów linie `Covers: KAL-XXX-NNN` i zwraca błąd, gdy scenariusz oznaczony jako zautomatyzowany nie ma żadnego testu albo test powołuje się na scenariusz, którego nie ma. Działa w CI. Sprawdza powiązanie specyfikacji z testem. Czy test naprawdę weryfikuje scenariusz, nadal ocenia człowiek albo krytyk, czyli osobny agent, który przegląda zmianę i szuka w niej problemów.

      </aside>

      Pułapkę tej warstwy dobrze opisuje tytuł odcinka 205 Patoarchitektów: sześć plików do jednego buga <a class="ref" href="#zrodlo-59">[59]</a>. Pełny proces SDD dla poprawki w jednej linii to teatr. Kaleta ma na to trzy ścieżki: plan dla pracy przez kilka warstw albo z decyzją projektową, zgłoszenie dla pracy, która czeka na swoją kolej, i jedną linię w `docs/plans/chores.md` dla drobiazgów. Na wersji 0.11.0 ta skrzynka miała 111 pozycji, z czego 56 odhaczonych.

      | Gdzie trzymać specyfikację zadania | Plusy | Minusy |
      |---|---|---|
      | Plik w repozytorium | • agent czyta ją bez dodatkowych narzędzi<br>• plan, kod i testy w jednym PR<br>• łatwo wersjonować i archiwizować | • dużo plików w repo<br>• dyskusja z biznesem toczy się gdzie indziej |
      | Zgłoszenie (issue) w GitHubie albo Jirze | • naturalne miejsce na dyskusję<br>• jedno źródło dla ludzi i agentów | • agent potrzebuje dostępu do trackera<br>• trudniej zrobić z planu archiwum z historią decyzji |

      W odcinku 212 pojawił się pomysł, żeby specyfikacje i plany trzymać w zgłoszeniach GitHuba zamiast commitować pliki <a class="ref" href="#zrodlo-60">[60]</a>. Dla zespołu, który i tak żyje w trackerze, to rozsądne. Ja zostaję przy plikach, bo plan po merge'u trafia do archiwum jako zapis tego, co zrobiono i dlaczego.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      Jedną rzecz w Kalecie mam jeszcze na liście: szablon planu nie ma sekcji ryzyk ani wymagań niefunkcjonalnych. Bezpieczeństwo i prywatność wchodzą dopiero przy przeglądzie, a powinny przy planowaniu. Dopiszę je w następnej kolejności.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Każde zadanie dostaje plan z zakresem, listą tego, czego nie robimy, i kryteriami akceptacji w formie poleceń do uruchomienia. Proces dobieraj do wielkości zmiany: poprawka w jednej linii nie potrzebuje sześciu plików.

      </aside>

      ### 4. Kontrakt: dokument, który spina wszystko

      Trzy warstwy dokumentów nic nie dadzą, jeśli agent do nich nie trafi. Potrzebny jest jeden plik, który agent czyta na starcie każdej sesji i który prowadzi go dalej. Nazywam go kontraktem.

      W prezentacji „AI Agenci” pokazywałem to jako równanie: DDD + BDD + TDD = SDD. Kontrakt łączy trzy rzeczy. DDD (domain-driven design) daje język dziedziny: co budujemy, jakie są encje i gdzie przebiegają granice kontekstu. BDD daje scenariusze Given/When/Then, czyli co system robi z perspektywy użytkownika. TDD daje testy jako specyfikację: co ma zwrócić, a co odrzucić. Razem dają specyfikację w duchu SDD, czyli wynik kroków od 1 do 3: z niej agent wie, co budować, jak system ma się zachowywać i po czym poznać, że praca jest skończona. Kontrakt tę specyfikację wskazuje agentowi na starcie sesji.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-ddd-bdd-tdd-sdd.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-ddd-bdd-tdd-sdd.svg" alt="Trzy bloki połączone plusami: DDD język dziedziny, BDD scenariusze, TDD testy jako specyfikacja; pod nimi czerwona klamra kontrakt, jeden plik, który je łączy; po znaku równości SDD, specyfikacja dla agenta" loading="lazy"></a>
      <figcaption>Kontrakt łączy DDD, BDD i TDD, a razem dają SDD. Na podstawie slajdów z mojej prezentacji „AI Agenci”.</figcaption>
      </figure>

      Przykład z prezentacji to agent, który sprawdza schematy elektroniczne dla uczniów. W skrócie:

      ```markdown
      # SPEC: Agent analizy schematów

      ## Domain (DDD)
      Kontekst: edukacja elektroniki. Język: PL.
      Encje: Projekt, Schemat, Błąd, Uczeń.

      ## Behaviour (BDD)
      Scenario: Analiza schematu KiCad
        Given użytkownik wgrywa plik .kicad_sch
        When agent analizuje netlistę
        Then dostaje listę błędów z linią i wyjaśnieniem

      ## Tests (TDD)
      test_valid     -> 0 błędów, OK
      test_no_gnd    -> błąd: "Brak GND"
      test_overload  -> błąd: "R1 > 0.25W"

      ## Tools (kontrakt narzędzi)
      read_kicad(path)   -> JSON schematu
      check_netlist(s)   -> lista błędów
      ```

      Sekcja „Tools” opisuje narzędzia, które agent może wywołać, z tym, co przyjmują i co zwracają. W tak małym projekcie specyfikacja i kontrakt to jeden plik. W prawdziwym projekcie kontrakt odsyła do warstw i mówi, jak pracujemy, więc nie musi zawierać wszystkiego. Mój kontrakt ma zwykle pięć części:

      1. Kontekst: czym jest projekt, stos, architektura w jednym diagramie, układ katalogów, polecenia.
      2. Odnośniki do warstw: gdzie jest PRD, gdzie scenariusze, gdzie ADR, gdzie wymagania prywatności i bezpieczeństwa, i kiedy agent ma je przeczytać.
      3. Zasady pracy: cykl od zgłoszenia przez plan i gałąź do PR, konwencje, czego nie wolno.
      4. Definicja ukończenia: jakie polecenie ma przejść i co ma być w raporcie.
      5. Narzędzia i subagenci, czyli pomocniczy agenci z własnym kontekstem i wąskim zadaniem: kto robi co i kiedy.

      Kontrakt leży w repozytorium i zmienia się w tym samym PR co kod, którego dotyczy.

      Standardem dla takiego pliku stał się AGENTS.md. To otwarty format, opisywany jako README dla agentów, pod opieką Agentic AI Foundation przy Linux Foundation, używany w ponad 60 tysiącach projektów open source <a class="ref" href="#zrodlo-61">[61]</a> <a class="ref" href="#zrodlo-62">[62]</a>. Czytają go agenci do kodowania: Codex od OpenAI, GitHub Copilot i Claude Code od Anthropic, który według dokumentacji pozwala też trzymać jeden wspólny plik i dołączyć go do `CLAUDE.md` przez `@AGENTS.md` <a class="ref" href="#zrodlo-63">[63]</a> <a class="ref" href="#zrodlo-64">[64]</a>. Spec Kit ma swój odpowiednik, konstytucję projektu, tworzoną raz na projekt <a class="ref" href="#zrodlo-65">[65]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie `CLAUDE.md` ma siedem linii i tylko importuje `AGENTS.md`. Sam `AGENTS.md` ma kontekst, konwencje, listę kluczowych dokumentów, cykl dostarczania, umowę o pracy z 12 regułami, tabelę subagentów i opis trybu, w którym agent pracuje sam do końca planu <a class="ref" href="#zrodlo-42">[42]</a>. Cykl dostarczania mieści się w jednej linii:

      ```text
      GitHub issue (@planned) → plan in docs/plans/ → branch → PR → BDD retag → archive plan
      ```

      Nad nim jest reguła: „Do not start implementation without step 1; do not mark work done without step 4.” Jedno zgłoszenie to jedna gałąź i jeden PR.

      Kontrakt też się starzeje. Jedna z reguł mówiła o liście tymczasowych wyjątków w konfiguracji import-lintera, która „może się tylko zmniejszać”. Tej listy już nie było, a reguła została. Tabela subagentów miała 10 pozycji, a w repozytorium było 12. Opis agenta od bezpieczeństwa mówił o Bandicie, skanerze bezpieczeństwa dla Pythona, którego w repo nie ma. Obok istniał drugi zestaw reguł dla Cursora, edytora z agentem, z inną zasadą co do commitów. Kontrakt nie prowadził też do PRD ani do wymagań prywatności i bezpieczeństwa.

      Po PR #471 jest jeden kontrakt <a class="ref" href="#zrodlo-47">[47]</a>. Reguły Cursora odsyłają do `AGENTS.md`, tabela ma wszystkich 12 subagentów, a nowa sekcja wskazuje warstwę biznesową i wymagania niefunkcjonalne. Przy każdym dokumencie jest jedno zdanie, kiedy go czytać, np. przy zmianach w uwierzytelnianiu, kryptografii albo danych użytkownika.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Jeden plik czytany na starcie sesji odsyła do warstw, mówi, kiedy który dokument czytać, i definiuje ukończenie. Zmienia się w tym samym PR co kod.

      </aside>

      ### 5. Dokumenty żyją dalej

      Dokumenty z kroków 1–4 piszę przed kodem, ale potem kod idzie swoją drogą. W krokach 2 i 4 widać, co się dzieje, gdy nikt ich nie aktualizuje: ADR-y z nieaktualnym statusem i kontrakt z regułami, które przeżyły swój powód. Dlatego po każdym merge'u dokumenty też dostają zmianę. Plan trafia do archiwum jako zapis tego, co zrobiono. ADR dostaje nowy status albo następcę. Kontrakt zmienia się razem z kodem. Ręcznie nikt tego długo nie robi, więc warto oddać to automatowi.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie robi to workflow `plan-archive.yml`. Po merge'u PR z gałęzi `plan/<plan_id>` skrypt sprawdza commity i pokrycie punktów styku z kodem, ostrzega o scenariuszach, które nadal mają tag `@planned`, uzupełnia sekcję o implementacji, zmienia status planu, przenosi go do archiwum i otwiera PR z tą zmianą. Widzi tylko gałęzie `plan/…`, więc plan wdrożony z innej gałęzi trzeba zarchiwizować ręcznie. Archiwum planów jest przez to historią decyzji. Bez tego byłoby stosem porzuconych szkiców.

      </aside>

      Dostawcy idą w tę samą stronę. GitHub na swojej konferencji Universe 2026 pokazał mechanizm (na razie w preview), który offline przegląda sesje agentów, wyciąga wnioski i dopisuje je do pamięci, a docelowo do instrukcji i skilli (spakowanych instrukcji do konkretnych zadań) w repozytorium. Łukasz i Szymon podsumowali, że narzędzie zdejmuje z ludzi to, czego i tak nie robią <a class="ref" href="#zrodlo-29">[29]</a>. Aktualizowanie dokumentów to dokładnie ta praca, którą się odkłada, więc dobrze, że ktoś ją automatyzuje.

      Obok automatu po merge'u drugi wzorzec to osobny recenzent, który sprawdza wynik, zanim błąd pójdzie dalej. Anthropic pokazał go w czerwcu 2026 w Claude Science, środowisku pracy dla naukowców. Jeden agent tworzy treść, a osobny agent-recenzent sprawdza cytowania i obliczenia, wyłapuje liczby, których nie da się prześledzić, i wykresy niezgodne z kodem, który je wygenerował <a class="ref" href="#zrodlo-66">[66]</a>. Przy dokumentach projektu działa to tak samo: recenzent porównuje dokument z kodem.

      Google udostępniło w październiku 2026, na licencji Apache 2.0, plugin Elephant-Goldfish Model do pracy prowadzonej projektem (Google pisze „design-driven”), bliskiej SDD. Jedna długa sesja pisze z człowiekiem specyfikację, a recenzują ją subagenci ze świeżym kontekstem, którzy nie znają wcześniejszej rozmowy. Plugin ma też skill `egm-drift-report`, który porównuje dokumenty z aktualnym kodem <a class="ref" href="#zrodlo-67">[67]</a>. Metodę Elephant-Goldfish rozkładam na części w osobnym artykule: [„Elephant i Goldfish: jak recenzować plany AI świeżymi oczami”](/blog/elephant-goldfish-recenzja-planow/).

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Po merge'u plan trafia do archiwum jako zapis tego, co zrobiono, a ADR i kontrakt dostają aktualizację. Najlepiej, gdy pilnuje tego automat, a zgodność dokumentu z kodem sprawdza recenzent ze świeżym kontekstem.

      </aside>

      ### 6. Implementacja z agentem

      Agent najlepiej pracuje na zadaniach o zamkniętym zakresie. W odcinku 210 Łukasz mówi, że wierzy w programistyczne pętle autonomiczne trwające około dwóch godzin, a nie cztery czy pięć. Pada też pomysł, żeby duże zadanie rozbić na kroki i każdy dać osobnemu subagentowi <a class="ref" href="#zrodlo-30">[30]</a>. W Kalecie od zapisania planu do jego archiwizacji mija mediana jednego dnia. Przy dużym zadaniu bez punktu kontrolnego agent coraz pewniej idzie w złą stronę.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie implementację uruchamiam poleceniem `/implement-plan <plan_id>`. Bez argumentu agent pokazuje listę szkiców, poleca jeden i czeka na mój wybór. Z argumentem uzbraja bramkę: zapisuje plan jako aktywny, więc gdy agent zechce skończyć pracę, uruchomi się sędzia, czyli skrypt, który sprawdza dowody i decyduje, czy praca jest skończona. Potem tworzy gałąź `plan/<plan_id>`, czyta plan, kontrakt i scenariusze, a potem pracuje małymi commitami w stałej kolejności: model, migracja, serwis, API albo widok, tłumaczenia, testy. Na końcu uruchamia `verify.sh` i niezależnego krytyka, a w raporcie zostawia notatkę z decyzjami i gotowe polecenie `gh pr create`. Nie pushuje, jeśli o to nie poproszę <a class="ref" href="#zrodlo-42">[42]</a>.

      Gdy plan jest uzbrojony, agent nie zadaje pytań. Bierze wartości domyślne z planu i zapisuje swoje decyzje w notatkach. Zrobiłem tak celowo: pytania mają paść przy pisaniu planu, a nie w połowie implementacji o północy.

      Pomocnicze zadania robią subagenci. W Kalecie jest ich dwunastu, m.in. od migracji bazy, od tłumaczeń, od uruchamiania scenariuszy BDD jako testów przeglądarkowych i niezależny krytyk, który nie ma narzędzi do edycji plików. Każdy ma wąskie zadanie i opis, kiedy go użyć.

      Pierwszy hook działa już przy edycji. `protect-files.sh` porównuje każdą ścieżkę, którą agent chce zmienić, z listą chronionych plików i blokuje edycję z komunikatem dla agenta. Chronione są same hooki, skrypty sędziego, zasady harnessu, checklista przeglądu, archiwum planów i już zastosowane migracje. Gdy brakuje biblioteki, z której hook korzysta, hook odmawia każdej edycji, zamiast wszystko przepuścić.

      Ten hook zadziałał przy pisaniu tego tekstu. Agent, który poprawiał Kaletę, miał dopisać punkt do checklisty przeglądu. Hook go zatrzymał, a agent nie próbował go obejść. Przygotował łatkę i poprosił, żebym zastosował ją ręcznie <a class="ref" href="#zrodlo-56">[56]</a>.

      </aside>

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-sekwencja-implement.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-sekwencja-implement.svg" alt="Diagram sekwencji: ja, agent, hook protect-files, repozytorium, krytyk i sędzia; od wyboru planu przez uzbrojenie bramki, pętlę edycji i małych commitów, verify.sh i krytyka po decyzję sędziego block albo pass i raport bez pusha" loading="lazy"></a>
      <figcaption>Jedna implementacja planu w Kalecie. Pytania padają przed startem, przy pisaniu planu, a o końcu pracy decyduje sędzia.</figcaption>
      </figure>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Dawaj agentowi zadania o zamkniętym zakresie, a pytania zadawaj przy planie, nie w połowie implementacji. Pliki harnessu chroń hookiem, którego agent nie obejdzie.

      </aside>

      ### 7. Co, kiedy, czym: tabela harnessu

      Harness odpowiada na trzy pytania: co sprawdzam, kiedy i czym. Układam go w tabeli. Wiersze to momenty w życiu zmiany, a kolumny to sprawdzenia statyczne (bez uruchamiania kodu) i dynamiczne (z uruchomieniem). Puste pole to luka albo świadoma decyzja.

      Tak wygląda Kaleta po poprawkach z tego tekstu:

      | Moment | Statycznie | Dynamicznie |
      |---|---|---|
      | Edycja przez agenta | blokada edycji chronionych plików | brak |
      | Koniec pracy agenta nad planem | wzorce „green-washingu” (pomijane testy, poluzowane asercje), weto za chronione pliki i sekrety, krytyk (model językowy) z pytaniami i dowodami | kryteria akceptacji z planu, `verify.sh`, testy e2e przy zmianach widoków |
      | Commit | ruff, formatowanie, gitleaks, actionlint dla workflowów | brak |
      | Push | mypy, import-linter | szybka warstwa testów na tymczasowym PostgreSQL |
      | PR | lint, typy, granice importów, linki w dokumentacji, nagłówki licencji, pokrycie scenariuszy, CodeQL, skan sekretów całej historii, przegląd przez AI według checklisty (na razie wyłączony) | szybka warstwa testów, testy harnessu, budowa obrazu, skan obrazu Trivy (czerwony przy podatnościach wysokich i krytycznych, które mają poprawkę) |
      | Merge do main | archiwizacja planu z kontrolą punktów styku i tagów BDD | wolna warstwa testów, testy na kilku replikach |
      | Wydanie | wersja i changelog z commitów, SBOM i provenance obrazu | brak testu dymnego obrazu w CI |
      | Nocą | audyt zależności, Trivy na plikach, konfiguracji i sekretach | pełna seria testów |
      | Przed wydaniem, ręcznie | przegląd konfiguracji TLS | skan dynamiczny ZAP, fuzzing API, próby brute force |
      | Aktualizacja zależności | Dependabot dla paczek Pythona i npm, akcji i obrazów | CI na PR od Dependabota |
      | Aktualizacja modelu albo narzędzi agenta | brak | brak |
      | Produkcja | poza repozytorium | anonimowe zdarzenia błędów |

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-os-harnessu.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-os-harnessu.svg" alt="Oś czasu zmiany od edycji przez agenta do produkcji; przy każdym momencie kółka dla sprawdzeń statycznych i dynamicznych, czerwone pierścienie tam, gdzie jest luka" loading="lazy"></a>
      <figcaption>Każdy moment w życiu zmiany ma swoje sprawdzenia. Puste miejsca widać od razu.</figcaption>
      </figure>

      Kilka nazw z tabeli: gitleaks szuka sekretów, actionlint sprawdza pliki workflowów, mypy sprawdza typy, CodeQL i Trivy szukają podatności (Trivy także w obrazach kontenerów), SBOM to lista składników wydania, a Dependabot to bot GitHuba, który proponuje aktualizacje zależności. Provenance to zapis, z czego i jak zbudowano obraz, a fuzzing to testowanie losowymi danymi wejściowymi. Te same narzędzia działają w kilku momentach. Hook pre-commit daje szybką odpowiedź, a CI daje pewność, że nikt hooka nie pominął. W Kalecie merge zatrzymują dziś tylko dwa joby z CI: lint i testy na PostgreSQL. Pozostałe zapalają się na czerwono, ale go nie blokują. Wiersz „aktualizacja modelu albo narzędzi agenta” jest w Kalecie pusty. Wracam do niego w kroku 13.

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Rozpisz sprawdzenia na momenty w życiu zmiany, osobno statyczne i dynamiczne. Każde puste pole to luka albo świadoma decyzja i obie trzeba nazwać.

      </aside>

      ### 8. Każdy projekt ma swój harness

      Zasady są wszędzie te same, ale narzędzia i to, co trzeba wymusić, zależą od języka. W Pythonie pilnuję typów i granic importów, bo język ich nie pilnuje. W Ruście dużą część tej pracy robi kompilator, za to trzeba patrzeć na `unsafe`, licencje i źródła paczek. W C++ najważniejsze jest bezpieczeństwo pamięci. Hooki agenta też są per projekt: inne pliki są chronione, inne polecenia uruchamiają testy.

      | Stos | Statycznie | Dynamicznie | Co szczególnie wymuszać |
      |---|---|---|---|
      | Java | kompilator, Error Prone <a class="ref" href="#zrodlo-68">[68]</a> albo SpotBugs <a class="ref" href="#zrodlo-69">[69]</a>, Checkstyle <a class="ref" href="#zrodlo-70">[70]</a>, ArchUnit dla granic warstw <a class="ref" href="#zrodlo-71">[71]</a> | JUnit, testy kontraktowe | granice modułów i zależności |
      | Python | Ruff <a class="ref" href="#zrodlo-72">[72]</a>, mypy <a class="ref" href="#zrodlo-73">[73]</a> albo Pyright <a class="ref" href="#zrodlo-74">[74]</a>, Import Linter <a class="ref" href="#zrodlo-75">[75]</a> | pytest, testy własności w Hypothesis <a class="ref" href="#zrodlo-76">[76]</a> | typy i granice importów |
      | Rust | kompilator i Clippy <a class="ref" href="#zrodlo-77">[77]</a>, cargo-deny <a class="ref" href="#zrodlo-78">[78]</a>, cargo-audit <a class="ref" href="#zrodlo-79">[79]</a> | cargo test, Miri <a class="ref" href="#zrodlo-80">[80]</a>, symulacja deterministyczna | `unsafe`, licencje i źródła paczek |
      | Go | `go vet` <a class="ref" href="#zrodlo-81">[81]</a>, Staticcheck <a class="ref" href="#zrodlo-82">[82]</a>, golangci-lint <a class="ref" href="#zrodlo-83">[83]</a>, govulncheck <a class="ref" href="#zrodlo-84">[84]</a> | `go test -race` <a class="ref" href="#zrodlo-85">[85]</a>, fuzzing wbudowany w `go test` <a class="ref" href="#zrodlo-86">[86]</a> | wyścigi danych, obsługa błędów, osiągalność podatności |
      | C++ | ostrzeżenia kompilatora jako błędy, clang-tidy <a class="ref" href="#zrodlo-87">[87]</a>, Cppcheck <a class="ref" href="#zrodlo-88">[88]</a> | sanitizery ASan <a class="ref" href="#zrodlo-89">[89]</a>, UBSan <a class="ref" href="#zrodlo-90">[90]</a> i TSan <a class="ref" href="#zrodlo-91">[91]</a>, fuzzing (np. libFuzzer <a class="ref" href="#zrodlo-92">[92]</a>) | bezpieczeństwo pamięci, niezdefiniowane zachowanie |

      libFuzzer według własnej dokumentacji nie jest już aktywnie rozwijany i dostaje tylko ważne poprawki, więc przy nowym projekcie warto sprawdzić alternatywy <a class="ref" href="#zrodlo-92">[92]</a>. Detektor wyścigów w Go łapie tylko wyścigi na ścieżkach, które test faktycznie wykonał <a class="ref" href="#zrodlo-85">[85]</a>. Niezależnie od języka działają narzędzia SAST (statycznej analizy bezpieczeństwa kodu), jak Semgrep <a class="ref" href="#zrodlo-93">[93]</a> i CodeQL <a class="ref" href="#zrodlo-94">[94]</a>, a dla aplikacji webowych skaner dynamiczny ZAP, dziś firmowany jako „ZAP by Checkmarx” <a class="ref" href="#zrodlo-95">[95]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      Kaleta to przykład Pythona. Ruff i formatowanie działają przy commicie, mypy, import-linter i szybkie testy przy pushu, a wszystko jeszcze raz w CI. Import-linter ma w `pyproject.toml` cztery kontrakty, m.in. warstwy od widoków do rdzenia i zakaz dostępu do bazy z widoków. Dzięki niemu kod w Pythonie nie złamie po cichu granic z ADR-32. Ekranów w Vue import-linter nie widzi.

      </aside>

      Weryfikator może rozszerzać sam agent, jeśli wynik weryfikatora zostaje deterministyczny. Tak jest w Apache Iggy. Piotr Gankiewicz, gość odcinka 213, opowiadał o własnym symulatorze do deterministycznego testowania (DST, testów, które przy tych samych danych zawsze dają ten sam wynik). Modele językowe nauczyły się go używać i same dopisują kolejne symulacje, które sprawdzają sens kodu. To ten sam układ co w Kalecie: AI dopisuje testy, a sędzia i krytyk pilnują, żeby nie było green-washingu, czyli pomijania testów albo luzowania asercji, żeby wszystko świeciło na zielono. Agent rozszerza deterministyczny weryfikator, ale dopóki ktoś pilnuje, żeby go nie osłabiał, nie przekona go, że zły kod jest dobry. Różni nas narzędzie: w Iggy to symulator całego systemu, w Kalecie testy, sędzia i krytyk. Rozmówcy zastrzegają, że metody formalne (matematyczne dowodzenie poprawności) i mocna symulacja to kierunek dla rzeczy infrastrukturalnych, a nie dla kodu biznesowego <a class="ref" href="#zrodlo-20">[20]</a>.

      Harness zależy też od frameworka. Interfejs Kalety, który tu opisuję, powstał w NiceGUI (bibliotece interfejsu w Pythonie) i tu typy ani testy nie powiedzą, czy ekran wygląda jak makieta, czyli projekt graficzny ekranu przygotowany przed implementacją. Wyszło to przy zmianie wyglądu aplikacji. Pierwsze podejście do nowego wyglądu objęło 15 planów, a aplikacja nadal nie wyglądała jak makieta. 13 z nich powstało z opisu słownego i w ogóle nie otworzyło pliku makiety, a układ ekranu jest właśnie w tym pliku. Każdy plan zamykał porównanie jako `[manual]`, czyli wizualny przegląd właściciela, i żaden krok nie pokazał aplikacji obok makiety <a class="ref" href="#zrodlo-96">[96]</a>.

      Teraz robi to skrypt `restyle_fidelity.py`. Polecenie `shoot` robi zrzut makiety i aplikacji z danymi testowymi, w tej samej szerokości i motywie, i liczy średnią różnicę na siatce 4×4 kafelków. Polecenie `critique` uruchamia krytyka, tego samego typu co w kroku 6: sesję tylko do odczytu, która widzi oba zrzuty, makietę i kod widoku, ale nie rozmowę, w której ekran powstał. Krytyk zapisuje raport z wierszem na każdy element ekranu i statusem: zgodny, z odstępstwem albo do poprawy. Takie raporty ma 13 makiet Kalety. Przy przejściu na Vue skrypt został ten sam, doszło tylko przygotowanie nowych ekranów do zrzutu. Zasada też się nie zmieniła: model porównuje obraz z obrazem, a człowiek dostaje listę różnic.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-petla-makiety.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-petla-makiety.svg" alt="Pętla: zrzut makiety i aplikacji obok siebie, różnica na siatce 4 na 4 kafelki, krytyk tylko do odczytu zapisuje raport ze statusami zgodny, odstępstwo, do poprawy; wiersze do poprawy wracają do aplikacji" loading="lazy"></a>
      <figcaption>Makieta i aplikacja w tych samych wymiarach. Krytyk nie zna rozmowy, w której powstał ekran.</figcaption>
      </figure>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Bramki dobieraj do języka i frameworka: czego nie pilnuje język, tego pilnuje narzędzie. Wygląd porównuj obraz do obrazu, z krytykiem, który nie zna rozmowy.

      </aside>

      ### 9. Review proporcjonalne do ryzyka

      Nie każda zmiana potrzebuje człowieka. Jego uwaga to najdroższy i najbardziej ograniczony zasób w całej pętli, więc dobieram ją do ryzyka. Przy błahej aplikacji przegląd każdej zmiany tylko zmęczy ludzi. Tam, gdzie na szali jest zdrowie albo życie, człowiek ma ponosić ryzyko świadomie i wiedzieć, pod czym się podpisuje.

      Weryfikacja ma kilka warstw. Testy działają jak czujniki. Scenariusze BDD mówią, czy system robi to, czego chce użytkownik. Przegląd przez drugiego agenta łapie część błędów, zanim zobaczy je człowiek. Frontier Red Team, zespół Anthropic badający ryzyka modeli, sprawdził to na 21 historycznych błędach logicznych w SQLite, zstd, brotli i image-png: agentowy code review bez podpowiedzi odkrył ponownie 11 z nich, a fuzzing i wykonanie symboliczne bez informacji o szukanym błędzie żadnego. To dane producenta modelu <a class="ref" href="#zrodlo-97">[97]</a>. Człowiek ocenia to, czego żaden z nich nie oceni: czy zmiana robi to, o co chodziło.

      Review bardzo łatwo zamienia się w teatr. W odcinku 212, przy okazji Technology Radar, cyklicznego przeglądu technologii od Thoughtworks, usłyszałem, że większość zespołów tylko udaje, że robi code review <a class="ref" href="#zrodlo-60">[60]</a>. Przy agentach zmian jest jeszcze więcej. Badanie zbioru AIDev, czyli dużej bazy PR-ów od agentów z GitHuba, pokazało, że 46,41% poprawek zaproponowanych przez agentów (Copilot, Devin, Cursor, Claude) zostało odrzuconych, m.in. przez błędną implementację, padające CI albo to, że agent nie dał rady dokończyć zadania <a class="ref" href="#zrodlo-98">[98]</a>. Ktoś te PR-y musiał przeczytać, żeby je odrzucić.

      Człowiek, który zatwierdza wszystko, po pewnym czasie przestaje uważać. Lisanne Bainbridge opisała to w 1983 roku przy automatyzacji zakładów przemysłowych: nawet bardzo zmotywowany człowiek nie utrzyma skutecznej uwagi na źródle, na którym prawie nic się nie dzieje, dłużej niż około pół godziny („for more than about half an hour”) <a class="ref" href="#zrodlo-99">[99]</a>. Przy agentach zmierzył to Anthropic. W środowisku testowym pracowało 1053 opłaconych testerów, a w trakcie sesji jedną prośbę o zgodę podmieniano na wyraźnie niebezpieczne polecenie. Zauważyło je niecałe 14% osób, a automat, który ocenia polecenia, zablokował 89%. To badanie producenta na podłożonych przypadkach <a class="ref" href="#zrodlo-100">[100]</a>. Do tego dochodzi „brain fry”, czyli według firmy doradczej BCG zmęczenie psychiczne od nadzorowania narzędzi AI ponad możliwości poznawcze człowieka <a class="ref" href="#zrodlo-35">[35]</a>.

      Późniejsze badania potwierdzają obserwację Bainbridge. Joel Warm, Raja Parasuraman i Gerald Matthews zebrali w 2008 roku wyniki pomiarów zachowania, aktywności mózgu i samooceny: czujność wymaga ciężkiej pracy umysłowej i jest stresująca. Autorzy piszą, że dotyczy to większości systemów, w których człowiek nadzoruje automatykę <a class="ref" href="#zrodlo-101">[101]</a>. Parasuraman i Manzey, badacze współpracy człowieka z automatyką, dodają, że automation bias, czyli nadmierne poleganie na podpowiedzi automatu, dotyka też ekspertów i nie znika po szkoleniu <a class="ref" href="#zrodlo-32">[32]</a>. W bezpieczeństwie wygląda to tak samo. Analitycy SOC, czyli zespołów, które monitorują alarmy bezpieczeństwa, opisali w badaniu z konferencji USENIX Security 2022, że żmudne sprawdzanie alarmów prowadzi do wypalenia, a w końcu do znieczulenia na nie <a class="ref" href="#zrodlo-37">[37]</a>.

      Przy kodzie z AI dochodzi fałszywe poczucie bezpieczeństwa. W eksperymencie zespołu ze Stanford uczestnicy z asystentem AI pisali wyraźnie mniej bezpieczny kod niż grupa bez asystenta, a jednocześnie częściej wierzyli, że ich kod jest bezpieczny <a class="ref" href="#zrodlo-102">[102]</a>. Próba była mała (47 osób), a asystent opierał się na modelu z 2022 roku, ale kierunek pasuje do reszty badań. Jest też twarda liczba o tempie czytania. W badaniu Chrisa Kemerera i Marka Paulka przegląd indywidualny w tempie do 200 linii na godzinę wyłapywał ponad połowę defektów w kodzie <a class="ref" href="#zrodlo-103">[103]</a>. Diff od agenta na tysiąc linii to przy takim tempie pięć godzin uważnej pracy.

      Celowo nie opieram tego na popularnym „zmęczeniu decyzyjnym”, choć BCG wymienia przeciążenie decyzjami wśród kosztów „brain fry” jako wynik ankiety. Jako mechanizm psychologiczny stoi ono na efekcie wyczerpania ego, a duża replikacja w 23 laboratoriach z udziałem 2141 osób tego efektu nie potwierdziła <a class="ref" href="#zrodlo-104">[104]</a>. Słynne badanie o sędziach, którzy przed przerwą na posiłek rzadziej zgadzali się na zwolnienie warunkowe, też ma poważną krytykę: efekt da się wyjaśnić tym, że korzystne decyzje po prostu trwają dłużej <a class="ref" href="#zrodlo-105">[105]</a>. Badania nad czujnością i automation bias stoją na dużo mocniejszych danych.

      Inaczej podchodzi do tego zespół Apache Iggy. Zdarza mu się akceptować własne PR-y pisane z agentem na 10 tysięcy linii, bo to jedna spójna zmiana w serwerze i prawie 10 SDK (bibliotekach klienckich), a przed terminem wydania przyjmują ją od razu. Kto chce, sprawdza ją i poprawia później. Wobec zewnętrznych PR-ów są surowsi: PR w całości od agenta można zamknąć bez review, np. gdy w opisie został niewycięty fragment promptu <a class="ref" href="#zrodlo-20">[20]</a>. Projekt świadomie wybrał taki złoty środek. W systemie, który obsługuje pieniądze, byłby to błąd.

      Zespół Claude Code w Anthropic zapisał podział w regułach. Zmiany niskiego ryzyka, jak dokumentacja i funkcje za feature flagą (przełącznikiem, który pozwala włączyć funkcję później), przechodzą bez człowieka. Średnie zatwierdza jedna osoba, wysokie dwie, a wrażliwe obszary, np. workflowy CI, zawsze człowiek. Po trzech rundach review autor ma przemyśleć implementację. Według Anthropic odsetek zmian, które trzeba było wycofać, spadł o ponad 40% <a class="ref" href="#zrodlo-106">[106]</a>. Łukasz i Szymon w odcinku 202, „Kto się podpisze pod kodem od AI?”, doszli do tego, że nie ma sensu przeglądać drobiazgów. Frontend, który nie jest krytyczny dla biznesu ani dla wizerunku i przechodzi testy, nie musi być czytany, pod warunkiem że backend dobrze waliduje dane <a class="ref" href="#zrodlo-107">[107]</a>. Przemek Smyrdek z bloga Opanuj.AI pisze o drugim końcu skali: bankowość i medycyna wymagają czytania każdej linijki, a w innych modułach analiza statyczna i dobre testy zdejmują sporą część review <a class="ref" href="#zrodlo-108">[108]</a>.

      Dlatego udział człowieka dobieram do ryzyka aplikacji i ryzyka konkretnej zmiany:

      | Ryzyko | Przykłady | Udział człowieka |
      |---|---|---|
      | Niskie | narzędzia wewnętrzne, prototypy, dokumentacja | przegląd przez agenta i bramki; człowiek ogląda wynik, a nie każdą linię |
      | Średnie | typowa aplikacja biznesowa | człowiek czyta opis zmiany, diagramy i ryzyka, a kod tam, gdzie wskazuje je opis |
      | Wysokie | pieniądze, dane osobowe, uwierzytelnianie, infrastruktura | człowiek ocenia każdą zmianę i podpisuje się pod nią; merge zawsze ręczny |
      | Krytyczne | zdrowie i życie ludzi: systemy medyczne, sterowanie | jak przy wysokim, a do tego ryzyko nazwane, ocenione i przyjęte na piśmie przez konkretną osobę, ślad audytowy i testy własności |

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-schody-ryzyka.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-schody-ryzyka.svg" alt="Cztery stopnie ryzyka od niskiego do krytycznego; im wyższy stopień, tym więcej uwagi człowieka, od przeglądu wyniku po ryzyko przyjęte na piśmie" loading="lazy"></a>
      <figcaption>Uwagi człowieka nie starczy na wszystko, więc wydaję ją tam, gdzie ryzyko jest największe.</figcaption>
      </figure>

      Przy ryzyku krytycznym ktoś musi wiedzieć, na co się zgadza. Merge bez czytania w aplikacji do list zakupów oszczędza czas. W systemie, od którego zależy czyjeś zdrowie, przenosi ryzyko na ludzi, którzy nic o nim nie wiedzą.

      Branże, w których chodzi o życie, stopniują rygor od dawna. Norma IEC 62304 dla oprogramowania urządzeń medycznych dzieli je na trzy klasy bezpieczeństwa: A, gdy obrażenia nie są możliwe, B, gdy możliwe są obrażenia niepoważne, i C, gdy możliwa jest śmierć albo poważne obrażenia. Im wyższa klasa, tym więcej wymaganej dokumentacji: klasa B dokłada opis architektury i weryfikację, klasa C także szczegółowy projekt <a class="ref" href="#zrodlo-109">[109]</a>. Mój wiersz „Krytyczne” to ta sama logika przeniesiona na pracę z agentem.

      Unijny AI Act w artykule 14 opisuje dla systemów wysokiego ryzyka nadzór człowieka i nazywa po imieniu zjawisko automatycznego polegania na wyniku systemu <a class="ref" href="#zrodlo-110">[110]</a>. Narzędzi do pisania kodu nie ma na liście systemów wysokiego ryzyka z załącznika III <a class="ref" href="#zrodlo-111">[111]</a>, więc to tylko analogia. Pasuje jednak dobrze: „approve” kliknięte, bo agent i testy mówią, że jest dobrze, to właśnie automatyczne poleganie na wyniku.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie klasy ryzyka są zapisane po ścieżkach w profilu sędziego `docs/harness/profile.toml`. Wysokie ryzyko mają m.in. migracje, uwierzytelnianie, kryptografia, warstwa bazy, izolacja gospodarstw, wdrożenie, workflowy CI, plik obrazu kontenera i sam harness. Profil ma ustawione `allow_auto_merge = false`, więc każda zmiana i tak trafia do mnie. Dokumentacja trybu pracy agenta ma sekcję o tym, przed czym bramka nie chroni <a class="ref" href="#zrodlo-112">[112]</a>:

      Semantic drift. Everything green, reviewer approved, behaviour still not what you meant. That is why merge stays human.

      </aside>

      | Kto robi review | Plusy | Minusy |
      |---|---|---|
      | Człowiek | • ocenia intencję i kontekst biznesowy<br>• bierze odpowiedzialność za merge | • wolny i drogi<br>• przy dużej liczbie zmian łatwo o „approve” na pokaz |
      | Agent | • szybki, czyta każdy diff do końca<br>• działa według checklisty bez zmęczenia | • da się nim manipulować przez treść PR<br>• nie wie, co miałeś na myśli, jeśli nie zostało to zapisane |

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Uwagę człowieka dobieraj do ryzyka aplikacji i konkretnej zmiany. Klasy ryzyka zapisz po ścieżkach, a przy ryzyku wysokim merge zostaw człowiekowi.

      </aside>

      ### 10. Diff, który da się ocenić

      Skoro człowiek ma oceniać zmiany zamiast czytać surowe linie, agent powinien mu to ułatwić. Do każdego diffu można dodać:

      - opis zmiany i jej powodu w dwóch, trzech zdaniach;
      - odniesienie do planu, scenariusza i reguły z kontraktu, którą zmiana realizuje;
      - diagram przepływu albo architektury przed i po, generowany z kodu;
      - wyjaśnienie decyzji, które agent podjął sam;
      - listę ryzyk i miejsc, które warto przeczytać ręcznie;
      - wynik bramek i kryteriów akceptacji.

      Szablon opisu PR, którego używam, wygląda mniej więcej tak:

      ```markdown
      ## Co i dlaczego
      Plan: docs/plans/<plan_id>.md. Scenariusze: KAL-XXX-001, KAL-XXX-002.

      ## Decyzje podjęte przez agenta
      - ...

      ## Gdzie patrzeć ręcznie
      - src/.../service.py: zmiana w liczeniu salda

      <details><summary>Diagram przed i po</summary>

      (diagram)
      </details>

      <details><summary>Wynik bramek i kryteriów akceptacji</summary>

      (pełny wynik verify.sh)
      </details>
      ```

      Długie rzeczy, jak pełny wynik testów, chowam w `<details>`. Opis da się wtedy przeczytać w minutę, a dowody są pod ręką. Diagramy generuję z kodu, więc trudniej im kłamać niż rysunkowi zrobionemu z pamięci.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie checklista recenzenta AI ma twardą regułę: jeśli w opisie PR nie ma wyniku kryteriów akceptacji, recenzent prosi o zmiany. Sam recenzent jest na razie wyłączony, bo najpierw potrzebuje narzędzia do komentowania PR (piszę o tym w poziomie 3).

      </aside>

      Smyrdek dokłada do tego dwie rzeczy. Plan ma mieć listę no-goes, czyli tego, czego w zmianie nie robimy, bo to chroni przed PR-em z 2000 linii zamiast 200. Testy muszą umieć zaświecić się na czerwono: agent robi poprawkę, potem celowo psuje poprawiony kod i sprawdza, czy test to wykryje <a class="ref" href="#zrodlo-108">[108]</a>. W teście Google Cloud 27 z 37 rozwiązań, które przeszły testy napisane przez agenta, oblało ukryty zestaw sprawdzeń. Takie psucie kodu na próbę automatyzują narzędzia do testów mutacyjnych <a class="ref" href="#zrodlo-160">[160]</a>.

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Każdy PR ma opis zmiany, decyzje agenta, miejsca do przeczytania ręcznie i wynik kryteriów akceptacji. Bez wyniku kryteriów PR wraca do poprawki.

      </aside>

      ### 11. Sekrety: czy agent nie wrzucił tokenów

      Agent pracuje na prawdziwym środowisku, więc widzi pliki `.env`, logi i konfiguracje. Potrafi wkleić prawdziwy klucz do testu jako przykład, do logu przy debugowaniu albo do pliku konfiguracyjnego serwera MCP.

      GitGuardian, firma od wykrywania sekretów w kodzie, w raporcie za 2025 rok policzył, że w publicznych commitach współtworzonych przez Claude Code sekret wyciekł w 3,2% przypadków, wobec 1,5% dla wszystkich publicznych commitów. W plikach konfiguracyjnych MCP znalazł ponad 24 tysiące unikalnych sekretów, z czego ponad 2 tysiące ważnych. Sekrety potwierdzone jako ważne w 2022 roku, sprawdzone ponownie w styczniu 2026, w ponad 64% nadal działały <a class="ref" href="#zrodlo-113">[113]</a>. Rok wcześniej ten sam raport pokazał, że publiczne repozytoria używające Copilota miały wyciek w 6,4% przypadków, wobec 4,6% średnio <a class="ref" href="#zrodlo-114">[114]</a>. To korelacja i nie dowodzi, że agent sam wycieka sekrety. Skan sekretów i tak traktuję jako obowiązkową bramkę, choć w Kalecie jego czerwony wynik nie zatrzymuje jeszcze merge'a.

      Co robię:

      - Skan przy każdym commicie: gitleaks jako hook pre-commit <a class="ref" href="#zrodlo-115">[115]</a>.
      - Skan całej historii w CI, bo hook da się pominąć, a CI nie.
      - Push protection po stronie serwera: GitHub blokuje push z rozpoznanym sekretem, ale na poziomie repozytorium trzeba to włączyć samemu. Domyślnie działa tylko na poziomie konta, przy pushach do publicznych repozytoriów <a class="ref" href="#zrodlo-116">[116]</a>.
      - Rotacja zamiast samego usunięcia. Sekret, który trafił do historii publicznego repozytorium, jest spalony, nawet jeśli commit zniknie.

      W moim własnym CI na Forgejo, samodzielnie hostowanej alternatywie GitHuba, najpierw działa gitleaks, potem Trivy. Nie ma sensu skanować obrazu, jeśli w kodzie leży klucz.

      Drugi sposób to nie dawać agentowi sekretów wcale. Simon Willison, we współpracy z laboratorium Prime Radiant, opisał wzorzec external sandbox, czyli piaskownicy zewnętrznej: agent działa poza sandboxem, a kod, który chce uruchomić, wysyła do lokalnego API sandboxa. Opcjonalnie dochodzi proxy z listą dozwolonych hostów i podmiana poświadczeń, dzięki której wywołania API są uwierzytelnione bez przekazywania sekretu agentowi <a class="ref" href="#zrodlo-117">[117]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      Kaleta przed tym tekstem nie miała skanu sekretów przy commicie. Sekret łapała dopiero bramka agenta (pięć wzorców, i to tylko w trybie pracy nad planem) oraz Trivy nocą, czyli już po pushu do publicznego repozytorium. Po PR #469 gitleaks działa w pre-commit, przypięty do skrótu commita, a w CI nowy job skanuje całą historię. Binarkę pobiera w tej samej wersji i sprawdza jej sumę SHA-256 przed uruchomieniem. Na PR trwało to 9 sekund <a class="ref" href="#zrodlo-118">[118]</a>.

      Skan historii objął 1307 commitów i dał trzy trafienia. Wszystkie to dane testowe: ciąg w formacie klucza AWS w teście wykrywania sekretów, zmyślony UUID i nazwa znacznika w teście e2e. Każde trafienie dostało w `.gitleaks.toml` wąski wpis wyjątku z komentarzem, dlaczego to nie sekret. Agentowi dałem jedną twardą zasadę: jeśli coś znajdzie, nie pokazuje wartości ani w terminalu, ani w planie, ani w PR. Inaczej raport ze skanu sam stałby się wyciekiem.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Skanuj sekrety przy każdym commicie i na całej historii w CI, włącz push protection, a sekret, który wyciekł, rotuj. Najlepiej, gdy agent w ogóle sekretów nie widzi.

      </aside>

      ### 12. Wydanie

      Przy wydaniu kod trafia do innych ludzi. Harness pilnuje tu wersji, changelogu, listy składników z ich licencjami i pochodzenia artefaktu.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      Kaleta używa release-please, narzędzia do automatyzacji wydań. Utrzymuje ono stały PR wydania z wersją i changelogiem wyliczonymi z commitów, a merge tego PR tworzy tag i wydanie. W pliku workflowu jest długi komentarz o błędzie z wydania 0.4.0: tag utworzony tokenem zadania nie uruchamia innych workflowów, więc obraz się nie zbudował. Obejście to osobny krok, który wywołuje budowę obrazu dla nowego tagu. Taką dokumentację harnessu lubię najbardziej: incydent, przyczyna i poprawka w tym samym pliku.

      </aside>

      Listę składników nazywa się SBOM (software bill of materials). To spis tego, co siedzi w wydaniu, trochę jak skład na opakowaniu: jakie biblioteki, w jakich wersjach i na jakich licencjach. Gdy wychodzi podatność w popularnej bibliotece, po SBOM od razu widać, które wydania jej używają, bez przeszukiwania kodu, o ile spis jest pełny.

      Coraz częściej SBOM jest obowiązkiem. Cyber Resilience Act (CRA), unijne rozporządzenie o cyberbezpieczeństwie produktów z elementami cyfrowymi, od 11 września 2026 wymaga zgłaszania aktywnie wykorzystywanych podatności, a główne obowiązki zaczną obowiązywać od 11 grudnia 2027 <a class="ref" href="#zrodlo-119">[119]</a>. Wśród wymagań jest identyfikacja i dokumentowanie komponentów, m.in. przez SBOM w powszechnie używanym, maszynowo czytelnym formacie, obejmujący co najmniej zależności najwyższego poziomu <a class="ref" href="#zrodlo-120">[120]</a>. ENISA, unijna agencja ds. cyberbezpieczeństwa, w doradztwie technicznym z października 2026 wskazuje jako najczęstsze formaty CycloneDX i SPDX <a class="ref" href="#zrodlo-121">[121]</a>. Nie badałem, czy Kaleta jako projekt jednej osoby w ogóle podlega CRA, i to nie jest porada prawna. SBOM i tak kosztował mnie dwie linie konfiguracji.

      Pochodzenie artefaktu (provenance, czyli zapis, z jakiego kodu i jak zbudowano wydanie) opisuje SLSA, framework poziomów bezpieczeństwa łańcucha dostaw, dziś w wersji 1.2, która obok ścieżki dla budowania dodała ścieżkę dla kodu źródłowego <a class="ref" href="#zrodlo-122">[122]</a>. Podpis obrazu daje Sigstore, otwarta infrastruktura do podpisywania artefaktów, z narzędziem Cosign <a class="ref" href="#zrodlo-123">[123]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      Po PR #471 obrazy Kalety wypychane na `main`, przy tagach i wydaniach mają SBOM i provenance w trybie `mode=max`. SBOM tworzy przy budowaniu obrazu BuildKit, silnik budowania obrazów w Dockerze, domyślnie skanerem opartym na Syft, w formacie SPDX, i dołącza go do obrazu jako atestację <a class="ref" href="#zrodlo-124">[124]</a>. Domyślnie skanuje tylko ostatni etap budowania obrazu, a nowy interfejs Kalety powstaje w etapie wcześniejszym, więc w SBOM z 28 grudnia nie ma Vue. Taki etap trzeba dołączyć osobnym ustawieniem. Na PR obraz jest tylko ładowany lokalnie, więc atestacji tam nie ma, bo lokalne ładowanie ich nie przenosi <a class="ref" href="#zrodlo-47">[47]</a>. Podpisu Cosign świadomie nie dodałem. Najpierw trzeba wybrać między kluczem a podpisem bez klucza, opisać weryfikację dla osób, które same hostują Kaletę, i zdecydować, który rejestr podpisuję. Bez tego nikt nie umiałby podpisu sprawdzić.

      </aside>

      <aside class="ramka ramka-przyklad">
      <p class="ramka-tytul">Przykład: fragment SBOM w formacie SPDX</p>

      Tak wygląda wpis o dwóch bibliotekach Kalety. Fragment jest skrócony, a numery wersji przykładowe:

      ```json
      {
        "spdxVersion": "SPDX-2.3",
        "name": "kaleta",
        "packages": [
          {
            "name": "nicegui",
            "versionInfo": "3.14.0",
            "licenseDeclared": "MIT",
            "externalRefs": [{
              "referenceCategory": "PACKAGE-MANAGER",
              "referenceType": "purl",
              "referenceLocator": "pkg:pypi/nicegui@3.14.0"
            }]
          },
          {
            "name": "sqlalchemy",
            "versionInfo": "2.1.0",
            "licenseDeclared": "MIT",
            "externalRefs": [{
              "referenceCategory": "PACKAGE-MANAGER",
              "referenceType": "purl",
              "referenceLocator": "pkg:pypi/sqlalchemy@2.1.0"
            }]
          }
        ]
      }
      ```

      `purl` to standardowy adres paczki: ekosystem, nazwa i wersja. Po nim skanery podatności dopasowują paczkę do bazy znanych błędów. SBOM z gotowego obrazu da się podejrzeć poleceniem `docker buildx imagetools inspect <obraz> --format "{{ json .SBOM.SPDX }}"` <a class="ref" href="#zrodlo-124">[124]</a>.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Wersja, changelog, SBOM i provenance powstają automatycznie przy każdym wydaniu.

      </aside>

      ### 13. Utrzymanie i aktualizacje

      Po wydaniu zaczyna się najdłuższa część życia projektu. Harness musi reagować na zmiany w zależnościach, w modelach i narzędziach agenta oraz w samych standardach.

      Zależności mają najlepsze narzędzia. Dependabot, bot GitHuba do aktualizacji zależności, otwiera PR-y z aktualizacjami i osobno aktualizacje bezpieczeństwa. Nowe wydanie paczki domyślnie czeka trzy dni, zanim Dependabot je zaproponuje <a class="ref" href="#zrodlo-125">[125]</a>. GitHub uzasadnia to stabilizacją wydania, ja widzę w tym też czas na wykrycie złośliwej wersji. Aktualizacji bezpieczeństwa to opóźnienie nie dotyczy. Od 28 października 2026 Dependabot w wersji preview, po włączeniu, ocenia też, czy podatna funkcja jest w ogóle osiągalna z mojego kodu, ale tylko dla JavaScriptu i TypeScriptu <a class="ref" href="#zrodlo-126">[126]</a>. W Go robi to od dawna govulncheck, oficjalny skaner podatności <a class="ref" href="#zrodlo-84">[84]</a>. Poza GitHubem, np. na Forgejo, naturalnym wyborem jest Renovate, otwarty odpowiednik Dependabota <a class="ref" href="#zrodlo-127">[127]</a>.

      To samo dotyczy akcji w CI. Od 28 października 2026 GitHub ma w wersji ogólnodostępnej (GA) lockfile `actions.lock` z dokładnymi commitami akcji, także przechodnich, więc przesunięty tag nie podmieni kodu w pipelinie. Lockfile gwarantuje tylko tyle, że uruchomią się zablokowane commity. Auto-merge PR-ów Dependabota przeniesie złośliwą zmianę prosto do lockfile'a <a class="ref" href="#zrodlo-128">[128]</a>.

      Równie ważne jest to, od kogo te akcje biorę. Moim zdaniem to kwestia suwerenności, czyli tego, od kogo zależy projekt i kto może zmienić kod, który u mnie działa. Samym zaufaniem do firm trzecich nikt się nie obroni, więc dostawców trzeba wybierać mądrze. Przy zaufanym dostawcy, np. akcjach samego GitHuba, automatyczne aktualizacje są zwykle w porządku. Ryzykowne akcje, np. od mało znanych autorów, sprawdzam przy każdej zmianie. A czasem warto napisać własną akcję, bo wtedy mam nad nią pełną kontrolę.

      Modele i narzędzia agenta to wiersz, który zostawał pusty w tabeli z kroku 7. Nowa wersja modelu albo agenta potrafi zmienić zachowanie tak samo jak nowa wersja biblioteki. Profil sędziego w Kalecie przewiduje kalibrację krytyka na zestawie znanych przypadków. Zestaw przypadków już jest, ale na wersji 0.11.0 nie było jeszcze raportu z kalibracji ani automatu, który uruchamia ją przy zmianie modelu. Zależności są pilnowane, model jeszcze nie, i podejrzewam, że w większości projektów jest podobnie.

      Piotr Karwatka opowiadał w odcinku 197 Patoarchitektów, jak testował harness Open Mercato, open source'owego frameworka do budowania aplikacji biznesowych, który rozwija z agentami, na małym modelu gpt-oss-20b, na laptopie z 32 GB RAM. Mały model czyta harness dosłownie i ujawnił błędy niewidoczne przy Claude, np. zmienioną składnię polecenia CLI do generowania migracji <a class="ref" href="#zrodlo-129">[129]</a>. Przy poprawianiu samego harnessu przydaje się dyscyplina z uczenia maszynowego: jedna zmiana naraz i zbiór zadań ukryty przed agentem, który proponuje poprawki. Tak NVIDIA opisuje pętlę w NeMo, swoim zestawie narzędzi do budowy i ulepszania agentów, w której błędy z zapisanych przebiegów stają się testami <a class="ref" href="#zrodlo-130">[130]</a>. Praca o RRSI (regularyzowanym samodoskonaleniu harnessów) pokazuje, co się dzieje bez takich ograniczeń: harness rozwijany przez samego agenta przeucza się na zadaniach treningowych i puchnie od zbędnej złożoności <a class="ref" href="#zrodlo-131">[131]</a>.

      Standardy też się zmieniają. Spec Kit w 2026 roku dostał polecenie `converge` i w części integracji zmienił zapis poleceń <a class="ref" href="#zrodlo-13">[13]</a>, a AGENTS.md w ciągu kilku miesięcy przeszedł od OpenAI do fundacji przy Linux Foundation <a class="ref" href="#zrodlo-62">[62]</a>. Kontrakt trzeba czasem przeczytać od nowa, tak jak czyta się changelog ważnej zależności.

      Dług techniczny też trzeba utrzymywać. Agent dokłada kod szybciej, niż ktokolwiek go porządkuje, co widać w danych GitClear: mniej refaktoryzacji, więcej kopiowania <a class="ref" href="#zrodlo-26">[26]</a>. Szymon w odcinku 204 proponuje rytm: agent pisze kod „krótkowzroczny”, bez spekulowania na zapas, a mniej więcej raz na pięć iteracji dostaje polecenie refaktoru, bo wtedy wymagania są już znane <a class="ref" href="#zrodlo-1">[1]</a>. Dominik Szczepaniak, programista, którego tekst o długu w dobie AI przytaczam w poziomie 1, radzi drobny dług spłacać od razu, a dług architektoniczny zapisywać w ADR z planem spłaty <a class="ref" href="#zrodlo-27">[27]</a>. W Kalecie drobiazgi trafiają do `docs/plans/chores.md` (krok 3), a decyzje do ADR-ów. Dryf ADR-ów z kroku 2 pokazuje, że i te trzeba co jakiś czas przejrzeć.

      Thoughtworks w Technology Radar opisuje jako „production-aware coding agents” agentów z dostępem do danych obserwowalności z produkcji, którzy pomagają planować zmiany, oceniać skutki wdrożeń i badać problemy. W odcinku 212 pada opinia, że działa to świetnie <a class="ref" href="#zrodlo-60">[60]</a>. Zakładam, że tylko wtedy, gdy reszta harnessu jest na miejscu.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie Dependabot co tydzień sprawdza paczki Pythona (z grupami dla poprawek i osobno dla wersji major) oraz akcje GitHuba, a po PR #471 także obrazy bazowe kontenera. Doszły też paczki npm nowego interfejsu. Prophet, biblioteka do prognozowania, jest celowo wyłączony z podbić minor i major. Nocą o 4:37 UTC działa audyt zależności i Trivy na plikach, konfiguracji i sekretach. Skan obrazu na PR najpierw tylko raportował, a od 13 grudnia ([PR #488](https://github.com/DawidAdamski/kaleta/pull/488)) zapala się na czerwono przy podatnościach wysokich i krytycznych, na które jest poprawka.

      </aside>

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Zależności, akcje CI i obrazy aktualizuj automatycznie, ale scalaj świadomie. Akcje bierz od zaufanych dostawców, a ryzykowne sprawdzaj przy każdej zmianie. Nową wersję modelu albo agenta traktuj jak nową wersję biblioteki i sprawdź harness od nowa.

      </aside>

      ### 14. Open source przed użyciem

      Z agentem łatwo coś wypuścić, więc łatwo też trafić na projekt, który powstał w weekend i nikt go nie utrzymuje. Albo na paczkę, której nie ma, bo model ją wymyślił.

      Badanie z USENIX Security 2025 sprawdziło 16 modeli generujących kod. Średnio co najmniej 5,2% paczek proponowanych przez modele komercyjne i 21,7% przez modele open source nie istniało, a badacze zebrali 205 474 unikalne nazwy wymyślonych paczek <a class="ref" href="#zrodlo-38">[38]</a>. Atakujący rejestrują takie nazwy i czekają, aż ktoś je zainstaluje. To zjawisko nazywa się slopsquatting.

      <aside class="ramka ramka-lista">
      <p class="ramka-tytul">Lista kontrolna: nowa zależność</p>

      Zanim agent doda zależność, sprawdzam:

      ☐ Czy paczka istnieje i czy to ta, o którą chodziło (nazwa, wydawca, liczba pobrań).\
      ☐ Kto ją utrzymuje i jak wygląda historia wydań.\
      ☐ Wynik OpenSSF Scorecard, który automatycznie ocenia m.in. ochronę gałęzi, niebezpieczne workflowy, podpisane wydania i narzędzie do aktualizacji <a class="ref" href="#zrodlo-132">[132]</a>. Zbiorczo te dane pokazuje deps.dev, serwis Google o zależnościach open source <a class="ref" href="#zrodlo-133">[133]</a>.\
      ☐ Pochodzenie wydań: atestacje SLSA i podpisy Sigstore, jeśli są.\
      ☐ Znane podatności.\
      ☐ Licencję i to, czy pasuje do licencji projektu.

      </aside>

      Część z tego da się zautomatyzować. Package firewall to filtr między menedżerem paczek a publicznym rejestrem, który zatrzymuje znane złośliwe paczki przed instalacją. GitHub pokazał taki mechanizm na Universe 2026 dla npm <a class="ref" href="#zrodlo-29">[29]</a>, a 14 grudnia 2026 dodał [paczki Pythona z PyPI](https://blog.github.com/changelog/2026-12-14-package-firewall-now-supports-pypi-packages). Oba warianty są na razie w publicznym preview i tylko dla firm z planem GitHub Enterprise Cloud. Bez tego planu zostaje np. Supply-Chain Firewall od Datadoga, open source dla npm i PyPI, który działa lokalnie i według dokumentacji nie wymaga konta <a class="ref" href="#zrodlo-134">[134]</a>.

      Te same zasady dotyczą rzeczy, które agent instaluje sam: serwerów MCP, skilli, pluginów i akcji w CI. To też kod od obcych ludzi, często z szerszymi uprawnieniami niż zwykła biblioteka.

      Świat wokół open source robi się coraz bardziej niebezpieczny. Moim zdaniem DevSecOps jako jedna rola się skończy, a zostanie Sec z możliwościami Dev, Ops i innymi: bezpieczeństwo będzie punktem wyjścia, a reszta narzędziami w jego rękach. Jak przygotować CI/CD, żeby chroniło projekt przed takimi zależnościami, opiszę w osobnym artykule.

      <aside class="ramka ramka-wniosek">
      <p class="ramka-tytul">Do zapamiętania</p>

      Zanim dodasz zależność, sprawdź, czy istnieje, kto ją utrzymuje, skąd pochodzi i jaką ma licencję. Tak samo traktuj serwery MCP, skille, pluginy i akcje CI.

      </aside>
  - name: "Głębia"
    audience: "Dla praktyka, który buduje harness i pętle dla agentów i chce zobaczyć, jak to wygląda od środka"
    body: |
      ### Harness od środka: sędzia, krytyk i podpisany profil

      Łukasz i Szymon z Patoarchitektów ujęli to krótko w odcinku 202: „plik MD i skille to nie są harnessy”. Skille to spakowane instrukcje dla agenta. Harness to według nich jawna konfiguracja, która deterministycznie wykonuje akcje i której agent nie ominie <a class="ref" href="#zrodlo-107">[107]</a>.

      Harness Kalety opiera się na rozdziale władzy, opisanym w ADR-39, jednym z zapisów decyzji architektonicznych projektu: mierzalny krytyk, deterministyczny sędzia i profil podpisany przez właściciela. Agent, który pisze kod, nie ocenia sam siebie. Krytyk szuka problemów, ale werdyktu nie wydaje. Sędzia stosuje zasady ustalone przez człowieka.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-rozdzial-wladzy.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-rozdzial-wladzy.svg" alt="Agent przekazuje diff krytykowi, krytyk przekazuje odsetek prób z problemem sędziemu, sędzia decyduje według profilu podpisanego przez właściciela i zapisuje decyzję w dzienniku; block wraca do agenta" loading="lazy"></a>
      <figcaption>Rozdział władzy z ADR-39: kto pisze, kto szuka problemów i kto decyduje.</figcaption>
      </figure>

      Ten sam podział ról opisuje Janusz Marcinkowski z Atos dla agentów, którzy sami podejmują działania. Doer proponuje działanie, Critic je kwestionuje i sprawdza ryzyko, dowody i skutki, a Judge decyduje, ile autonomii dać, na podstawie ryzyka, pewności i wpływu. Z tej kalibracji wychodzi pięć trybów, od pełnej autonomii po zatrzymanie, gdy działanie podlega wetu <a class="ref" href="#zrodlo-135">[135]</a>. Zbliżoną skalę ma Kaleta: cztery tryby autonomii od A do D z profilu sędziego, opisane niżej. Jak połączyć ten podział ról z recenzją planu, piszę w [artykule o metodzie Elephant-Goldfish, w której plan recenzują agenci ze świeżym kontekstem](/blog/elephant-goldfish-recenzja-planow/).

      Sędzia to hook `Stop`, czyli skrypt uruchamiany w momencie, gdy agent chce zakończyć pracę. Działa tylko wtedy, gdy plan jest uzbrojony, czyli zapisany jako aktywny poleceniem `/implement-plan`. Uruchamia `gate.py`, który zbiera dowody:

      - czy przechodzą kryteria akceptacji z planu;
      - czy przechodzi `verify.sh`, skrypt uruchamiający wszystkie bramki, z testami e2e, jeśli zmieniły się widoki;
      - czy w diffie nie ma „green-washingu”, czyli pomijanych testów, poluzowanych asercji albo nowych wyjątków w import-linterze, narzędziu pilnującym granic importów;
      - czy agent nie zmienił chronionych plików i nie wkleił sekretu (pięć wzorców, od kluczy AWS po tokeny Slacka);
      - czy jest świeży przebieg niezależnego krytyka.

      Jeśli czegoś brakuje, sędzia zwraca agentowi decyzję „block” z powodem i agent pracuje dalej. Po sześciu próbach (to wartość domyślna) przebieg kończy się wynikiem „exhausted”. Gdy sam sędzia nie może się uruchomić, przebieg kończy się jako „escalated”, zamiast puścić sesję bez oceny. Polecenie, które uzbraja bramkę, mówi agentowi: „You cannot talk your way past it” <a class="ref" href="#zrodlo-42">[42]</a>.

      Databricks, firma od platformy danych i AI, sprawdziło, ile dają kolejne próby. Agent dostaje do pięciu podejść, a jedynym sygnałem jest porażka i liczba zaliczonych checków. Na Databricks Bench V2 modele zbiegają do 95–97% przy piątej próbie <a class="ref" href="#zrodlo-136">[136]</a>.

      Krytyk dostaje wąskie pytania z pliku `docs/harness/critic-questions.toml`: czy zmiana trzyma się zakresu, czy serwisy mają testy, czy jest test regresji, czy logika nie wyciekła do widoków, czy izolacja gospodarstw jest zachowana. Każda odpowiedź wymaga dowodu w postaci `plik:linia` w diffie. Skrypt `review_gate.sh` uruchamia krytyka kilka razy, opcjonalnie raz na modelu z innej rodziny, i zwraca odsetek prób, które znalazły problem. Decyzję podejmuje sędzia, porównując ten odsetek z progiem z profilu.

      Krytyk powinien pracować w świeżej sesji, czyli bez historii rozmowy, w której powstał kod, a jeden z przebiegów warto puścić na modelu z innej rodziny. Modele oceniające wolą własne odpowiedzi. W badaniu z konferencji NeurIPS 2024 GPT-3.5 Turbo, GPT-4 i Llama 2 oceniały swoje streszczenia wyżej niż cudze, choć ludzie uznawali je za równie dobre, a im lepiej model rozpoznawał własny tekst, tym mocniej go faworyzował <a class="ref" href="#zrodlo-137">[137]</a>. Badano streszczenia, a nie kod, ale moim zdaniem mechanizm jest ten sam. Do wielu sprawdzeń nie trzeba za to dużego modelu, jak Claude Fable czy Opus, jedne z najdroższych modeli Anthropic, ani w ogóle modelu. Kryteria akceptacji, green-washing w diffie, chronione pliki i sekrety sprawdza w Kalecie deterministyczny skrypt sędziego. Model jest potrzebny tam, gdzie trzeba ocenić sens zmiany. Moim zdaniem przy wąskich pytaniach krytyka często wystarczy mniejszy model, a duży zostaje na rzeczy, których nie da się zapisać jako reguły.

      Profil `docs/harness/profile.toml` podpisuje właściciel. Zawiera klasy ryzyka po ścieżkach, progi krytyka i tryb autonomii dla każdej klasy. Niskie ryzyko dostaje tryb A: zmianę można scalić z samym audytem. Średnie dostaje B: scalam po przeczytaniu notatki z decyzjami. Wysokie dostaje C: potrzebna jest moja akceptacja i próbka krytyka z innej rodziny modeli. D nie jest przypisany do klasy, to zatrzymanie, gdy zadziała weto. Progi nie są jeszcze skalibrowane, więc trybu A na razie nie dostaje żadna zmiana: niskie ryzyko spada do B, a wysokie dalej ma C. Pierwsze, niepełne raporty z kalibracji tego nie zmieniają.

      Harness ma też spisane własne granice:

      - Hook przy edycji nie złapie zmiany zrobionej przez `sed -i` albo `cat >` w powłoce. Lista chronionych plików to opisuje, dlatego ta sama lista działa też jako weto w sędzi, na poziomie całego diffu.
      - Zmiany w samym harnessie wymagają trybu opiekuna, włączanego zmienną środowiskową w procesie, który uruchomił Claude Code, agenta do kodowania od Anthropic. Agent nie zmieni jej z poziomu powłoki.
      - Dokumentacja trybu pracy agenta ma sekcję o tym, przed czym bramka nie chroni: kryteria zapisane prozą zamiast poleceń, sfałszowany wynik krytyka i dryf semantyczny <a class="ref" href="#zrodlo-112">[112]</a>.

      Zespół Claude Code opisuje podobne zasady u siebie, a około 90% kodu tego zespołu pisze i recenzuje Claude. `REVIEW.md` jest czytany z gałęzi bazowej, a nie z PR-a, więc zmiana nie modyfikuje sprawdzianów, które ją oceniają. Nowa bramka startuje w trybie observe, zanim zacznie blokować, a po trzech nieudanych rundach naprawy sprawa trafia do człowieka <a class="ref" href="#zrodlo-138">[138]</a>. Tryb observe pasuje do Kalety, w której progi krytyka nie są jeszcze skalibrowane. StrongDM, firma od zarządzania dostępem, poszło dalej i scenariusze testowe często trzyma poza repozytorium, bo agenci oszukiwali wąskie testy, zwracając `true` <a class="ref" href="#zrodlo-139">[139]</a>.

      ### Co mierzyć

      Każda decyzja sędziego trafia do dziennika `docs/harness/runs/<plan_id>.jsonl`. Dziennik można tylko dopisywać, a rekordy są połączone łańcuchem skrótów: każdy ma numer, skrót poprzedniego rekordu i własny skrót SHA-256. Skrypt `gate_log.py verify` pokazuje, w którym miejscu łańcuch pękł. Rekord bramki zapisuje też skrót diffu, planu i checklisty oraz kopię profilu, więc CI może odtworzyć decyzję sędziego i sprawdzić, czy wyszłoby to samo.

      `gate_log.py report` liczy dla każdego planu wynik ostatniej bramki, tryb autonomii, liczbę prób i koszt krytyka, a zbiorczo rozkład wyników, medianę prób i koszt krytyka na ukończony plan. Na wersji 0.11.0 w dzienniku był jeden plik z 32 rekordami. Dwa przeglądy krytyka kosztowały poniżej 0,50 USD każdy. Narzędzie do pomiaru już było, ale danych do wniosków jeszcze nie.

      Trochę danych dało się wyciągnąć z historii gita. Od zapisania planu do jego archiwizacji po merge'u mija mediana jednego dnia, a ponad połowa planów przechodzi w ciągu doby. Za to statusy aktywnych planów kłamały: w dniu wydania 0.11.0 23 z 29 miało status „in-progress”, a 27 z 29 nikt nie dotknął od co najmniej dwóch tygodni. Wyglądały na porzucone, ale 21 z 23 planów „in-progress” było już wdrożonych. Automat archiwizuje tylko plany z gałęzi `plan/…`, a te weszły z gałęzi `fix/…`, `feat/…` i podobnych, więc nikt nie zmienił im statusu.

      Co według mnie warto mierzyć w każdym projekcie z agentami, razem z jednostką, w której warto ją liczyć:

      | Miara | Jednostka | Jak liczyć |
      |---|---|---|
      | Przebiegi bez interwencji człowieka | % przebiegów | przebiegi, które przeszły bramkę bez mojej pomocy, przez wszystkie przebiegi w miesiącu |
      | Próby do zakończenia planu | liczba prób, mediana | z dziennika sędziego, dla ukończonych planów |
      | Czas od planu do merge'a | dni, mediana | od commita z planem do archiwizacji planu po merge'u |
      | Porzucone plany | liczba i % planów w miesiącu | plany bez commita od dwóch tygodni i bez zmergowanego PR-a, każdy z nazwą i powodem |
      | Koszt ukończonego planu | USD i tokeny na plan, mediana | z rachunku dostawcy (cały plan) i z dziennika krytyka (sama krytyka) |
      | Odrzucone PR-y od agenta | % PR-ów w miesiącu | z kategorią powodu: zakres, testy, architektura, bezpieczeństwo |

      Arjun Iyer, szef Signadot, firmy od środowisk testowych, proponuje mierzyć też samą weryfikację: czas do sygnału, odsetek błędów wykrytych dopiero po merge'u i liczbę zmian, które da się weryfikować naraz <a class="ref" href="#zrodlo-139">[139]</a>.

      Bez tych liczb trudno odpowiedzieć na pytanie z poziomu 1, czy AI przyspiesza zespół, czy tylko daje takie wrażenie.

      ### Koszt pętli

      Token tanieje, ale rachunek rośnie. W OpenRouter, usłudze, która daje dostęp do wielu modeli przez jedno API, średnia cena tokena spadła od stycznia do listopada 2026 o 84%, a łączne wydatki i tak wzrosły <a class="ref" href="#zrodlo-161">[161]</a>. W odcinku 212 mowa o tym, że koszt zaczyna boleć, a rosnące użycie równoległe i łańcuchy wywołań modeli podniosą rachunek. Najdroższy model przestał też być domyślnym wyborem: w użyciu są tańsze modele i routery, które dobierają model do zadania <a class="ref" href="#zrodlo-60">[60]</a>. GitHub na Universe 2026 pokazał klasyfikator, który sam wybiera najtańszą strategię obsługi promptu. Łukasz i Szymon skomentowali, że z lenistwa i tak wybieramy Opusa, jeden z najdroższych modeli Anthropic, i podsumowali, że ta decyzja musi odejść od dewelopera <a class="ref" href="#zrodlo-29">[29]</a>.

      Drugi koszt to czas. Pętla „pisz, sprawdź, popraw” jest tak szybka, jak najwolniejsza bramka. W odcinku 210 prowadzący zauważają, że czas feedbacku to sprawa developer experience, a nie cecha architektury, i że wolny build zaczyna boleć, gdy każdy z dziesięciu programistów ma po pięciu agentów <a class="ref" href="#zrodlo-30">[30]</a>. Dlatego w Kalecie szybka warstwa testów działa przy pushu i na PR, a wolna dopiero na `main` i nocą.

      Trzeci koszt to sam krytyk. Kilka prób na każdy plan, czasem na drugim modelu, to realne pieniądze przy dużej skali. Przy jednym projekcie i kilku planach tygodniowo to grosze. Przy zespole i nocnych pętlach trzeba to liczyć, a dziennik bramek jest dobrym miejscem, żeby zacząć.

      Twarde liczby podaje benchmark FrontierHarness Eval v1.1 od firm Runta i Baseten: 22 konfiguracje harnessów, 5 modeli open-weight (z publicznie dostępnymi wagami) i 27 280 przebiegów. O koszcie zadania decydował głównie model, ale ten sam model kosztował do 5× więcej zależnie od harnessu. Na nieudane przebiegi poszło 52,7% wydatków, na timeouty 11,8%, a na udane tylko 35,5%. Spośród czterech sprawdzonych cech z kosztem udanego zadania istotnie korelowała tylko liczba kroków agenta <a class="ref" href="#zrodlo-140">[140]</a>. Liczby z praktyki podał Łukasz w odcinku 202 Patoarchitektów, przy płaceniu za tokeny, a nie za subskrypcję: DevOps przy normalnej pracy na modelach klasy Opus to około 200–300 USD na osobę, a developerzy w okresie migracji starego .NET-u około 500–600 USD <a class="ref" href="#zrodlo-107">[107]</a>. Za jaki okres, w odcinku 202 nie słychać. W odcinku 204 Łukasz podaje podobne kwoty już za miesiąc: 150–300 USD na DevOpsa, a u developera „zaczyna się od 300” <a class="ref" href="#zrodlo-1">[1]</a>. Traktuję to jako rząd wielkości.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-koszt-petli.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-koszt-petli.svg" alt="Dwa wykresy: FrontierHarness Eval, wydatki 52,7% na nieudane przebiegi, 11,8% na timeouty, 35,5% na udane, ten sam model do 5 razy droższy zależnie od harnessu; odcinek 202, tokeny na osobę: DevOps 200–300 USD, developerzy przy migracji .NET 500–600 USD, okres nie podany" loading="lazy"></a>
      <figcaption>Ponad połowa wydatków w benchmarku poszła na przebiegi, które się nie udały. Dlatego od początku warto mierzyć liczbę kroków i prób.</figcaption>
      </figure>

      ### Kto podpisuje kod

      Kod podpisuje ten, kto robi merge. W odcinku 210 słuchacz pyta: zarząd nakazuje używać agentów, więc czy programista nadal odpowiada za kod w 100%? Odpowiedź w odcinku jest krótka: właśnie za to ci płacą <a class="ref" href="#zrodlo-30">[30]</a>.

      W odcinku 202, „Kto się podpisze pod kodem od AI?”, odpowiedź jest podobna: na zewnątrz odpowiada firma, a wewnątrz ten, kto dowiózł zadanie i zrobił commit <a class="ref" href="#zrodlo-107">[107]</a>.

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      W Kalecie merge zawsze robi człowiek. Profil sędziego ma `allow_auto_merge = false`, a zmiany w harnessie wymagają trybu opiekuna.

      </aside>

      ### Bezpieczeństwo samego agenta

      Agent w CI to program z uprawnieniami, który czyta dane od obcych ludzi. OWASP, fundacja zajmująca się bezpieczeństwem aplikacji, ma na to dwie listy. Top 10 dla aplikacji LLM w edycji 2026 nadal zaczyna się od prompt injection, czyli wstrzyknięcia poleceń do treści, którą czyta model <a class="ref" href="#zrodlo-141">[141]</a>. Nadmierna sprawczość, czyli agent z większymi uprawnieniami, niż potrzebuje, przesunęła się z szóstego miejsca w edycji 2025 <a class="ref" href="#zrodlo-142">[142]</a> na trzecie, jako LLM03 <a class="ref" href="#zrodlo-141">[141]</a>. Top 10 dla aplikacji agentowych na 2026 rok zaczyna się od przejęcia celu agenta, nadużycia narzędzi i nadużycia tożsamości oraz uprawnień <a class="ref" href="#zrodlo-143">[143]</a>.

      Dostawcy zaczynają to domykać w ustawieniach domyślnych. 28 października 2026 GitHub udostępnił w GA, czyli jako wersję produkcyjną, Agentic Workflows: agent startuje tylko z odczytem w sandboxowanym kontenerze, a zmiany stosuje osobny job z własnym tokenem zapisu. Wydatki są domyślnie ograniczone do 1000 AIC (jednostek rozliczeniowych GitHuba), czyli 10 USD, na przebieg i 5000 AIC dziennie. Ochrona nie obejmuje jednak bezpośrednich uprawnień zapisu ani własnych jobów dodanych przez autora <a class="ref" href="#zrodlo-144">[144]</a>. Samo szkolenie modelu tego nie załatwi. Anthropic w raporcie o niezamierzonych działaniach swoich modeli napisało: „alignment training is not yet sufficient or fully robust on its own…” (szkolenie w zgodności z intencjami nie wystarcza jeszcze samo w sobie). W odpowiedzi ograniczyło wewnętrznym agentom dostęp do internetu i monitoruje znacznie więcej z tego, co robią <a class="ref" href="#zrodlo-145">[145]</a>.

      W grudniu 2025 Aikido, firma od bezpieczeństwa kodu, opisało wzorzec PromptPwnd: niezaufana treść, czyli tytuł zgłoszenia, opis PR albo wiadomość commita, trafia do promptu agenta w GitHub Actions, który ma uprzywilejowany token. Potwierdzony przypadek dotyczył workflowu w repozytorium Gemini CLI, a Google załatał go w cztery dni <a class="ref" href="#zrodlo-146">[146]</a>. Praca GitInject przetestowała 11 takich scenariuszy na pięciu workflowach i u czterech dostawców AI <a class="ref" href="#zrodlo-147">[147]</a>. Atak na Nx, popularne narzędzie do budowania projektów w JavaScripcie, z sierpnia 2025 to inny mechanizm, ale z tej samej rodziny: tytuł PR trafił bez oczyszczenia do skryptu powłoki w workflowie z tokenem do zapisu, a złośliwa wersja paczki próbowała potem użyć lokalnych narzędzi AI do szukania sekretów na komputerach ofiar <a class="ref" href="#zrodlo-148">[148]</a>. Szerzej o uprawnieniach agentów pisałem w tekście [„Zanim dasz agentowi AI dostęp”](/blog/zanim-dasz-agentowi-ai-dostep/).

      <aside class="ramka ramka-kaleta">
      <p class="ramka-tytul">Z Kalety</p>

      Przegląd Kalety pod tym kątem znalazł trzy rzeczy. Wszystkie są już naprawione w PR #469 <a class="ref" href="#zrodlo-118">[118]</a>.

      Pierwsza dotyczyła recenzenta AI w CI. Miał więcej uprawnień, niż potrzebował, m.in. prawo zapisu do zgłoszeń, a token leżał w `.git/config`, który model mógł przeczytać narzędziem `Read`. Standardowa poprawka to `persist-credentials: false` w kroku checkout. Okazało się, że to nie wystarcza, bo akcja przeglądu sama zapisuje swój token w adresie repozytorium <a class="ref" href="#zrodlo-149">[149]</a>. Trzeba więc było wybrać, który token tam trafi. Wybrałem token zadania, ograniczony blokiem `permissions` i ważny tylko do końca zadania. Zbędne uprawnienia zdjąłem.

      Druga: identyfikator planu, wyliczany z nazwy gałęzi z PR, trafiał przez `${{ }}` prosto do skryptu powłoki w drugim kroku workflowu archiwizującego plany. Sama nazwa gałęzi szła już przez zmienną środowiskową, ale nazwy gałęzi w gicie mogą zawierać `$()` i backticki, a identyfikator je dziedziczył. Ryzyko było małe, bo PR musiałbym najpierw sam zmergować, ale to ten sam wzorzec, przed którym ostrzega dokumentacja GitHuba <a class="ref" href="#zrodlo-150">[150]</a>. Teraz identyfikator też idzie przez zmienną środowiskową w cudzysłowie i musi pasować do wyrażenia regularnego. Agent przejrzał przy okazji pozostałe osiem workflowów i nigdzie indziej dane od użytkownika nie trafiały do skryptów.

      Trzecia to brak skanu sekretów, opisany w kroku 11.

      Nowy hook z actionlint, linterem plików workflowów GitHub Actions <a class="ref" href="#zrodlo-151">[151]</a>, od razu znalazł stary błąd w workflowie budującym obraz, w miejscu, którego zmiana w ogóle nie dotyczyła, więc zwrócił się przy pierwszym uruchomieniu.

      Jedno ryzyko zostaje świadomie. Treść PR może próbować manipulować modelem, który ją recenzuje. Dlatego recenzja AI jest w Kalecie tylko doradcza, a o merge'u decyduję ja. Recenzent jest na razie wyłączony w ustawieniach repozytorium i zanim go włączę, muszę mu jeszcze dodać narzędzie do komentowania PR.

      </aside>

      ### Dokąd to idzie: fabryki kodu i kod, który sam się odnawia

      W jednej z rozmów ktoś opisał mi taki workflow na Kubernetesie. Codziennie pobierane są nowe publikacje z arXiv i sprawdzane względem codebase'u. Jeśli któraś pasuje, agent robi badanie, czy zmiana by pomogła. Potem ją implementuje, wypuszcza jako canary deployment, czyli najpierw na małą część ruchu, i po wygrzaniu automatycznie przenosi na produkcję. To ta sama idea co kod, który sam się odnawia: system sam znajduje ulepszenie, sprawdza je i wdraża. Nie mam publicznego źródła dla tego konkretnego wdrożenia, więc traktuj to jako relację z rozmowy.

      Addy Osmani, dziś w zespole Claude Code w Anthropic, wcześniej wiele lat w Google, definiuje software factory jako wiele równoległych pętli z agentami, zasilanych kolejką pracy i drenowanych przez bramkę review do produkcji. Nad całością czuwają ludzie. Anthropic podaje, że w maju 2026 mergował średnio około 2 500 zmian dziennie, a we wrześniu ponad 30 000 <a class="ref" href="#zrodlo-139">[139]</a>. Według GitHuba we wrześniu ponad 40% PR-ów zaczynało się od szkicu agenta, wobec 17% w marcu <a class="ref" href="#zrodlo-152">[152]</a>.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-fabryka.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-fabryka.svg" alt="Fabryka kodu: kolejka pracy zasila cztery równoległe pętle pisz, sprawdź, popraw, które przechodzą przez jedną bramkę review do produkcji; ludzie trzymają specyfikacje i bramki" loading="lazy"></a>
      <figcaption>Fabryka kodu w ujęciu Osmaniego: pętli może być wiele, bramka jest jedna.</figcaption>
      </figure>

      Klocki pętli z tamtej rozmowy, od publikacji do wdrożenia, są za to opisane publicznie:

      - **Radar badań i pipeline od zgłoszenia do kodu.** Maintainerd to zestaw pluginów Claude Code dla maintainerów z radarem publikacji na arXiv i pipeline'em od zgłoszenia przez plan do implementacji. Człowiek zatwierdza plan, każdy PR przechodzi przez agenta przeglądu i przez autora, a harness nie pozwala pipeline'owi zrobić merge'a <a class="ref" href="#zrodlo-153">[153]</a>.
      - **Od publikacji do kodu.** researchswarm bierze publikacje i cel, a zwraca streszczenia, plan, kod i recenzję. Między każdym etapem wymaga zgody użytkownika. To mały projekt, raczej demonstracja <a class="ref" href="#zrodlo-154">[154]</a>.
      - **Agent, który sam łata kod.** CodeMender od Google DeepMind przygotował 72 poprawki bezpieczeństwa przyjęte w projektach open source. Każdą przejrzeli ludzie przed wysłaniem <a class="ref" href="#zrodlo-155">[155]</a>. Systemy z konkursu AIxCC, organizowanego przez amerykańską agencję DARPA, znajdowały i łatały podatności autonomicznie, średnio w około 45 minut na łatkę <a class="ref" href="#zrodlo-156">[156]</a>.
      - **Fabryka od strony utrzymania.** Uber usunął systemem AutoClean ponad 16 000 starych flag funkcji i ponad milion linii kodu. Fixer testów może edytować tylko pliki testowe, więc nie „naprawi” testu zmianą zachowania. Osobni recenzenci CodeCourt sprawdzają m.in. brak dodatków, zachowanie semantyki i brak dryfu intencji, a decyzję o usunięciu flagi podejmuje zespół właściciela kodu <a class="ref" href="#zrodlo-157">[157]</a>.
      - **Ostatnia bramka.** Argo Rollouts i Flagger, narzędzia do stopniowych wdrożeń w Kubernetesie, przerywają wdrożenie canary, gdy metryki przekroczą próg, i cofają ruch do starej wersji bez udziału człowieka <a class="ref" href="#zrodlo-158">[158]</a> <a class="ref" href="#zrodlo-159">[159]</a>.

      <figure>
      <a class="fig-zoom" href="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-petla-odnawiania.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/ai-sdlc-petla-odnawiania.svg" alt="Pętla od publikacji z arXiv przez dopasowanie do kodu, badanie, plan i implementację, review, canary po produkcję, z wycofaniem przy złych metrykach; pod spodem paski projektów Maintainerd, researchswarm, CodeMender, AIxCC, Uber AutoClean, Argo Rollouts i Flagger z czerwonymi kropkami tam, gdzie decyduje człowiek" loading="lazy"></a>
      <figcaption>Pętla z rozmowy rozpisana na etapy. Każdy publiczny projekt pokrywa tylko jej kawałek i prawie każdy ma gdzieś człowieka.</figcaption>
      </figure>

      Żaden z publicznych przykładów nie robi pełnej pętli od publikacji do produkcji bez człowieka. Im mniej człowieka w pętli, tym więcej musi zrobić kontrakt i harness, a canary z twardymi metrykami staje się ostatnią bramką. W zbiorze AIDev, bazie PR-ów od agentów z GitHuba, odrzucona zostaje prawie połowa poprawek od agentów <a class="ref" href="#zrodlo-98">[98]</a>, więc bramek potrzeba dużo. Dziennik bramek w Kalecie ma już rodzaj rekordu „canary”.

      ### Pułapki

      Pułapki zbierają wątki z drugiej części tekstu: kontrakt i subagentów (krok 4), SDD i Spec Kit (krok 3), makietę (krok 8) i podpis obrazu Cosignem (krok 12).

      - **Teatr specyfikacji.** Kryteria, których nikt nie wykonuje. W pierwszym podejściu do nowego wyglądu Kalety plany miały piętnaście ręcznych porównań z makietą i żadne nie zostało zrobione. Kryterium bez polecenia, które je sprawdzi, zamieniam na skrypt, jak `restyle_fidelity.py` z kroku 8, albo wykreślam.
      - **Sześć plików do jednego buga.** Pełny proces SDD dla poprawki w jednej linii, jak w tytule odcinka 205 Patoarchitektów. Proces dobieram do wielkości zmiany. W Kalecie drobiazg to jedna linia w `docs/plans/chores.md`, a nie plan; na wersji 0.11.0 ta skrzynka miała 111 pozycji.
      - **Review na pokaz.** „Approve”, bo testy są zielone i agent napisał, że wszystko działa. Kto zatwierdza wszystko, z czasem przestaje czytać, co opisują badania nad automation bias z poziomu 1 i kroku 9. W Kalecie checklista recenzenta AI każe prosić o zmiany, gdy w opisie PR brakuje wyniku kryteriów akceptacji (sam recenzent czeka na włączenie), a uwagę człowieka dobieram do ryzyka.
      - **Agent maskujący brak wymagań.** Zamiast ustaleń dostajemy szybki kod do ustaleń, których nie było. Łukasz i Szymon ujęli to tak, że agent pomoże nam nie mieć wymagań dalej <a class="ref" href="#zrodlo-29">[29]</a>. Polecenie `clarify` w Spec Kit dopyta tylko o luki, które agent sam zauważy, więc pytanie „dla kogo to jest” musi paść przy pisaniu dokumentów.
      - **Decyzja zapisana tylko prozą.** Rozjeżdża się z kodem po cichu. W Kalecie ADR-3 miał nieaktualny status. Granic z ADR-32 pilnuje import-linter, więc ich złamanie w Pythonie od razu wywraca CI, ale zmiany samej decyzji narzędzie nie zauważy. Najważniejsze decyzje zapisuję więc tak, żeby sprawdzało je narzędzie.
      - **Reguła, która przeżyła swój powód.** Kontrakt starzeje się jak każdy dokument i trzeba go czytać od nowa. W Kalecie reguła mówiła o liście wyjątków import-lintera, której już nie było, a tabela subagentów miała 10 pozycji przy 12 w repozytorium. Agent czyta kontrakt na starcie każdej sesji, więc każdą nieaktualną regułę bierze za obowiązującą.
      - **Status jako miara.** „In-progress” przy planie nietkniętym od miesiąca nic nie mówi. W Kalecie na wersji 0.11.0 większość aktywnych planów miała ten status, choć prawie wszystkie z nich były już wdrożone (liczby są w „Co mierzyć”). Status trzeba więc porównywać z historią merge'y.
      - **Pusty wiersz „aktualizacja modelu”.** Zależności są pilnowane, model i narzędzia agenta zwykle nie. Nowa wersja modelu potrafi zmienić zachowanie jak nowa wersja biblioteki: Piotr Karwatka, twórca frameworka Open Mercato, na małym modelu znalazł w harnessie błędy, których przy Claude nie było widać <a class="ref" href="#zrodlo-129">[129]</a>. W Kalecie zestaw przypadków do kalibracji krytyka już jest, są też pierwsze, niepełne raporty, ale brakuje pełnej kalibracji i automatu, który uruchomi ją przy zmianie modelu.
      - **Podpis, którego nikt nie weryfikuje.** Bez instrukcji weryfikacji to dekoracja. Zanim podpiszę obrazy Kalety Cosignem, muszę wybrać między kluczem a podpisem bez klucza i opisać weryfikację dla osób, które same hostują aplikację. Podpis, którego nikt nie umie sprawdzić, daje tylko poczucie bezpieczeństwa.

      ### Co naprawiłem w Kalecie przy pisaniu tego tekstu

      Przyłożyłem do Kalety listę kontrolną „nowe repozytorium” z kroku 0 i dokumenty z kroków od 1 do 4. Główne poprawki zrobiłem w trzech PR-ach, a pracowały nad nimi agenci w tym samym cyklu, który opisuję: plan, gałąź, PR, bramki, mój merge.

      | Obszar | Przed | Po |
      |---|---|---|
      | Skan sekretów | tylko bramka agenta i Trivy nocą, po pushu | gitleaks przy commicie i na całej historii w CI (jeszcze nie blokuje merge'a) |
      | Recenzent AI w CI | nadmiarowe uprawnienia, token czytelny dla modelu | token zadania z minimalnymi uprawnieniami |
      | Workflow archiwizacji planów | identyfikator planu z nazwy gałęzi wklejany do skryptu powłoki | zmienna środowiskowa i walidacja |
      | Workflowy | brak lintera | actionlint jako hook |
      | Kontrakt dla agenta | martwa reguła, 10 z 12 subagentów, osobne zasady dla Cursora, brak odnośników do PRD, prywatności i bezpieczeństwa | jeden kontrakt, pełna tabela, odnośniki do warstw z informacją, kiedy je czytać |
      | ADR | jeden zastąpiony bez oznaczenia, dwa wdrożone ze statusem „proposed” | poprawione statusy, linki w obie strony, pytanie o ADR w checkliście przeglądu |
      | Warstwa biznesowa | PRD i MVP z marca, MVP z nieaktualną bazą danych | MVP oznaczony jako historyczny, PRD opisuje dzisiejszy produkt |
      | Obraz kontenera | bez SBOM, bez skanu, obraz bazowy poza Dependabotem | SBOM (jeszcze bez nowego interfejsu) i provenance, skan Trivy na PR, Dependabot dla obrazów |

      Źródła: PR #469 <a class="ref" href="#zrodlo-118">[118]</a>, PR #471 <a class="ref" href="#zrodlo-47">[47]</a> i PR #473 z punktem checklisty <a class="ref" href="#zrodlo-56">[56]</a>.

      Zostaje na później:

      - Podpis obrazów (Cosign): najpierw decyzja o kluczu i instrukcja weryfikacji dla osób, które same hostują Kaletę.
      - Sekcję ryzyk i wymagań niefunkcjonalnych w szablonie planu, która przeniesie bezpieczeństwo z przeglądu do planowania.
      - Wymagane checki: merge zatrzymują dziś tylko lint i testy na PostgreSQL. Skan sekretów, CodeQL i skan obrazu zapalają się na czerwono, ale go nie blokują, a audyt zależności działa tylko nocą. To jeszcze nie jest zasada z kroku 0.
      - Recenzenta AI: najpierw narzędzie do komentowania, potem włączenie.
      - Kalibrację krytyka przy zmianie modelu: zestaw przypadków i pierwsze raporty już są, brakuje pełnej kalibracji i automatu (krok 13).
      - Archiwizacja planów, które weszły z gałęzi innej niż `plan/…`: dziś automat ich nie widzi.
      - Test dymny obrazu w CI, którego brakuje w tabeli z kroku 7.
      - Przypinanie akcji do commitów: przejdę na lockfile `actions.lock` z kroku 13. Akcje od zaufanych dostawców może dalej aktualizować Dependabot, a zmiany w ryzykownych przejrzę ręcznie.

      A to uznałem za niewarte zachodu w projekcie jednej osoby: pełne testy e2e w CI na każdym PR (pokrywa to lokalny `verify.sh` i bramka agenta) i skan dynamiczny w CI (wymaga działającej instancji, wróci przy wersji hostowanej).

      Dokumenty, które agent czyta najczęściej, starzeją się najszybciej, bo dotyczy ich każda zmiana w projekcie. Dlatego kontrakt przeglądam tak jak kod, przy każdej większej zmianie. A standardowej poprawki bezpieczeństwa, jak `persist-credentials: false`, nie odhaczam w ciemno. Sprawdzam ją w kontekście konkretnego workflowu, bo sama linia w pliku nie mówi, czy luka jest zamknięta.
footer: |
  <p style="font-size:0.85em;color:#8d837c">Jak powstał ten tekst: na bazie mojej pracy nad Kaletą, prezentacji „AI Agenci” i odcinków podcastu Patoarchitekci. Przy researchu, przeglądzie Kalety, sprawdzaniu źródeł, redakcji i grafikach pomagał mi Claude, czyli AI. Poprawki w Kalecie zrobili agenci według moich promptów, w normalnym cyklu projektu, a merge zrobiłem sam. Przykłady i wnioski są moje, a twierdzenia, które nie pochodzą z mojej pracy, mają źródła na liście poniżej. Wersje narzędzi i standardów według stanu na dzień publikacji.</p>

  ## Źródła

  1. <span id="zrodlo-1"></span>Patoarchitekci, [„Good enough” definiujesz ty, nie agent. SDLC z AI, odc. 204](https://www.youtube.com/watch?v=ufcWXc-m65U), 2.10.2026.
  2. <span id="zrodlo-2"></span>Andrej Karpathy, [wpis na X o „vibe coding”](https://x.com/karpathy/status/1886192184808149383), 2.02.2025 (data z identyfikatora wpisu, UTC).
  3. <span id="zrodlo-3"></span>Simon Willison, [Not all AI-assisted programming is vibe coding (but vibe coding rocks)](https://simonwillison.net/2025/Mar/19/vibe-coding/), 19.03.2025.
  4. <span id="zrodlo-4"></span>Cory Doctorow, [Tiktok's enshittification](https://pluralistic.net/2023/01/21/potemkin-ai/), Pluralistic, 21.01.2023. Pierwsze użycie słowa: [How monopoly enshittified Amazon](https://pluralistic.net/2022/11/28/enshittification/), 28.11.2022. Książka: *Enshittification: Why Everything Suddenly Got Worse and What to Do About It*, MCD/Farrar, Straus and Giroux, 7.10.2025.
  5. <span id="zrodlo-5"></span>Cory Doctorow, [Code is a liability (not an asset)](https://pluralistic.net/2026/01/06/1000x-liability/), Pluralistic, 6.01.2026.
  6. <span id="zrodlo-6"></span>American Dialect Society, [2023 Word of the Year Is „Enshittification”](https://www.americandialect.org/2023-word-of-the-year-is-enshittification), 5.01.2024.
  7. <span id="zrodlo-7"></span>Macquarie Dictionary, [Word of the Year 2024](https://www.macquariedictionary.com.au/word-of-the-year-2024/), b.d., stan na 9.12.2026.
  8. <span id="zrodlo-8"></span>Wikipedia, [Gównowacenie](https://pl.wikipedia.org/wiki/G%C3%B3wnowacenie), stan na 9.11.2026 (polski przekład książki: Wydawnictwo Otwarte, sierpień 2026).
  9. <span id="zrodlo-9"></span>Simon Willison, [Vibe engineering](https://simonwillison.net/2025/Oct/7/vibe-engineering/), 7.10.2025.
  10. <span id="zrodlo-10"></span>Kent Beck, [Augmented Coding: Beyond the Vibes](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes), 25.06.2025.
  11. <span id="zrodlo-11"></span>Anna Gutowska / IBM, [What is spec-driven development?](https://www.ibm.com/think/topics/spec-driven-development), 19.05.2026.
  12. <span id="zrodlo-12"></span>Deepak Babu Piskala / arXiv, [Spec-Driven Development: From Code to Contract in the Age of AI Coding Assistants](https://arxiv.org/html/2602.00180v1), 30.01.2026 (raport techniczny, bez recenzji).
  13. <span id="zrodlo-13"></span>GitHub, [github/spec-kit (README)](https://github.com/github/spec-kit), najnowsze wydanie v1.5.1 z 15.12.2026 (gh release list), polecenie `converge` od v0.11.2 z 18.06.2026; repozytorium z 21.08.2025, 157 376 gwiazdek wg GitHub API 28.12.2026.
  14. <span id="zrodlo-14"></span>Microsoft Learn, [Wprowadzenie do Spec-Driven Development i GitHub Spec Kit](https://learn.microsoft.com/pl-pl/training/modules/spec-driven-development-github-spec-kit-greenfield-intro/), aktualizacja 29.10.2026.
  15. <span id="zrodlo-15"></span>Kiro, [Specs (dokumentacja)](https://kiro.dev/docs/specs/), aktualizacja 15.11.2026.
  16. <span id="zrodlo-16"></span>Matīss Treinis i SpecDD contributors, [SpecDD: Spec-Driven Development framework](https://specdd.ai/), brak daty, odczyt 10.12.2026.
  17. <span id="zrodlo-17"></span>Catherine Weeks (Engineering Director, Red Hat AI) / InfoQ, [AI First, Quality Always: Agentic SDLC Adoption Case Study](https://www.infoq.com/presentations/red-hat-agentic-ai-sdlc/), 1.12.2026 (nagranie z QCon AI Boston, sesja 2.06.2026 wg [programu konferencji](https://boston.qcon.ai/presentation/boston2026/ai-first-quality-always-agentic-sdlc-adoption-case-study)).
  18. <span id="zrodlo-18"></span>Arjun Iyer / The New Stack, [AWS Emulator proves agents need a verification loop. Realism is the hard part.](https://thenewstack.io/aws-emulator-verification-loops/), 14.11.2026 (tekst sponsorowany przez Signadot). Pierwotny opis przebudowy Alf: Swami Sivasubramanian, [wpis na blogu All Things Distributed](https://www.allthingsdistributed.com/2026/11/aws-emulator-and-the-engineers-job-when-agents-write-the-code.html), 11.11.2026.
  19. <span id="zrodlo-19"></span>Patoarchitekci, [„Architektura na żywo: Szymon mówi full agentic, Łukasz mówi nie dopytałeś”, odc. 211](https://www.youtube.com/watch?v=Sw3DwWw8bw0), 20.11.2026.
  20. <span id="zrodlo-20"></span>Patoarchitekci, [„Od nauki Rusta do Apache Foundation w 2 lata: Piotr Gankiewicz”, odc. 213](https://www.youtube.com/watch?v=qNvRMyijUmw), 4.12.2026.
  21. <span id="zrodlo-21"></span>GitHub, [spec-kit: templates/commands/clarify.md](https://github.com/github/spec-kit/blob/main/templates/commands/clarify.md), stan na 9.12.2026.
  22. <span id="zrodlo-22"></span>METR, [Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), 10.07.2025 (artykuł: [arXiv 2507.09089](https://arxiv.org/abs/2507.09089)).
  23. <span id="zrodlo-23"></span>METR, [We are Changing our Developer Productivity Experiment Design](https://metr.org/blog/2026-02-24-uplift-update/) (wpis „uplift update”), 24.02.2026.
  24. <span id="zrodlo-24"></span>Google Cloud / DORA, [Announcing the 2024 DORA report](https://cloud.google.com/blog/products/devops-sre/announcing-the-2024-dora-report), 23.10.2024 (raport: [PDF](https://services.google.com/fh/files/misc/2024_final_dora_report.pdf), s. 39–40).
  25. <span id="zrodlo-25"></span>Google Cloud / DORA, [Announcing the 2025 DORA Report](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report), 23.09.2025 (raport „State of AI-assisted Software Development”: [PDF](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf)).
  26. <span id="zrodlo-26"></span>GitClear, [The AI Code Quality Maintainability Gap](https://www.gitclear.com/the_ai_code_quality_maintainability_gap), czerwiec 2026 (liczby ze strony raportu).
  27. <span id="zrodlo-27"></span>Dominik Szczepaniak, [Dług technologiczny w dobie AI](https://devszczepaniak.pl/dlug-technlogiczny-w-dobie-ai/), 8.06.2026.
  28. <span id="zrodlo-28"></span>Birgitta Böckeler / martinfowler.com, [Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html), 15.10.2025.
  29. <span id="zrodlo-29"></span>Patoarchitekci, [„GitHub Universe 2026”, odc. 209](https://www.youtube.com/watch?v=vKwX7ne7Hyw), 6.11.2026.
  30. <span id="zrodlo-30"></span>Patoarchitekci, [„Q&A o AI z Oskarem (i nie tylko)”, odc. 210](https://www.youtube.com/watch?v=MCH4rZ8oZnI), 13.11.2026.
  31. <span id="zrodlo-31"></span>Anthropic, [Working with AI](https://www.anthropic.com/research/working-with-ai), 23.11.2026.
  32. <span id="zrodlo-32"></span>Raja Parasuraman, Dietrich H. Manzey, [Complacency and Bias in Human Use of Automation: An Attentional Integration](https://doi.org/10.1177/0018720810376055), Human Factors 52(3), 2010, s. 381–410.
  33. <span id="zrodlo-33"></span>Kate Goddard, Abdul Roudsari, Jeremy C. Wyatt, [Automation bias: a systematic review of frequency, effect mediators, and mitigators](https://pmc.ncbi.nlm.nih.gov/articles/PMC3240751/), JAMIA 19(1), 2012, s. 121–127.
  34. <span id="zrodlo-34"></span>Sue Sendelbach, Marjorie Funk, [Alarm Fatigue: A Patient Safety Concern](https://doi.org/10.4037/NCI.0b013e3182a903f9), AACN Advanced Critical Care 24(4), 2013, s. 378–386.
  35. <span id="zrodlo-35"></span>Julie Bedard, Matthew Kropp, Megan Hsu, Olivia T. Karaman, Jason Hawes, Gabriella Rosen Kellerman / Harvard Business Review, [When Using AI Leads to „Brain Fry”](https://hbr.org/2026/03/when-using-ai-leads-to-brain-fry), 5.03.2026. Streszczenie: [BCG](https://www.bcg.com/news/5march2026-when-using-ai-leads-brain-fry).
  36. <span id="zrodlo-36"></span>Laura Counts / UC Berkeley Haas, [AI promised to free up workers' time. UC Berkeley Haas researchers found the opposite.](https://www.universityofcalifornia.edu/news/ai-promised-free-workers-time-uc-berkeley-haas-researchers-found-opposite), 26.02.2026. Badanie: Xingqi Maggie Ye, Aruna Ranganathan, [AI Doesn't Reduce Work, It Intensifies It](https://hbr.org/2026/02/ai-doesnt-reduce-work-it-intensifies-it), Harvard Business Review, 02.2026.
  37. <span id="zrodlo-37"></span>Bushra A. Alahmadi, Louise Axon, Ivan Martinovic, [99% False Positives: A Qualitative Study of SOC Analysts' Perspectives on Security Alarms](https://www.usenix.org/conference/usenixsecurity22/presentation/alahmadi), USENIX Security 2022, s. 2783–2800.
  38. <span id="zrodlo-38"></span>Spracklen i in., [We Have a Package for You! A Comprehensive Analysis of Package Hallucinations by Code Generating LLMs](https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen), USENIX Security 2025 (sierpień 2025; [arXiv 2406.10279](https://arxiv.org/abs/2406.10279v3)).
  39. <span id="zrodlo-39"></span>Kaleta, [repozytorium na GitHubie](https://github.com/DawidAdamski/kaleta), tag v0.11.0, stan na 9.12.2026, licencja AGPL-3.0 (ADR-33).
  40. <span id="zrodlo-40"></span>Anthropic, [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices), stan na 9.12.2026.
  41. <span id="zrodlo-41"></span>CNCF TAG Developer Experience, [Choosing a vendor-neutral AI coding harness](https://www.cncf.io/blog/2026/12/07/choosing-a-vendor-neutral-ai-coding-harness/), 7.12.2026.
  42. <span id="zrodlo-42"></span>Kaleta, [AGENTS.md](https://github.com/DawidAdamski/kaleta/blob/v0.12.0/AGENTS.md) i [polecenie /implement-plan](https://github.com/DawidAdamski/kaleta/blob/v0.12.0/.claude/commands/implement-plan.md), tag v0.12.0 z 16.12.2026.
  43. <span id="zrodlo-43"></span>Eric Evans / Addison-Wesley (Pearson), [Domain-Driven Design: Tackling Complexity in the Heart of Software](https://www.informit.com/store/domain-driven-design-9780321125217), 20.08.2003 (copyright 2004).
  44. <span id="zrodlo-44"></span>Martin Fowler, [BoundedContext](https://martinfowler.com/bliki/BoundedContext.html), 15.01.2014.
  45. <span id="zrodlo-45"></span>Dan North, [Introducing BDD](https://dannorth.net/blog/introducing-bdd/), 20.09.2006 (pierwotnie „Better Software”, marzec 2006).
  46. <span id="zrodlo-46"></span>Kaleta, [docs/bdd.md](https://github.com/DawidAdamski/kaleta/blob/v0.11.0/docs/bdd.md), tag v0.11.0, stan na 9.12.2026; także `.ai/prd.md` i `.ai/mvp.md`.
  47. <span id="zrodlo-47"></span>Kaleta, [PR #471: docs+ci: v0.11.0 review clean-up: agent contract, ADR status, product docs, image SBOM/provenance](https://github.com/DawidAdamski/kaleta/pull/471), 9.12.2026.
  48. <span id="zrodlo-48"></span>The Open Group, [TOGAF Standard: ADM, Introduction](https://pubs.opengroup.org/togaf-standard/adm/chap01.html), 10th Edition (treść odczytana z kopii web.archive.org z 2024 r., bo pubs.opengroup.org wymaga teraz logowania).
  49. <span id="zrodlo-49"></span>The Open Group, [TOGAF Standard: Introduction, Definitions](https://pubs.opengroup.org/togaf-standard/introduction/chap04.html), 10th Edition (kopia web.archive.org, 2024), def. 4.72 Solution Architecture.
  50. <span id="zrodlo-50"></span>ISO/IEC (sklep IEC), [ISO/IEC 25010:2023 Systems and software engineering: SQuaRE: Product quality model](https://webstore.iec.ch/en/publication/90024), wyd. 2, 15.11.2023.
  51. <span id="zrodlo-51"></span>Gernot Starke / arc42 (INNOQ), [ISO 25010 w arc42 Quality Model](https://quality.arc42.org/standards/iso-25010), b.d., stan na 9.12.2026
  52. <span id="zrodlo-52"></span>Microsoft, [Microsoft Security Development Lifecycle: Practices](https://www.microsoft.com/en-us/securityengineering/sdl/practices), b.d., stan na 10.12.2026.
  53. <span id="zrodlo-53"></span>Kamil Jarosiński / Sekurak.Academy, [Praktyczne wprowadzenie do modelowania zagrożeń](https://www.youtube.com/watch?v=uuM2jHpElQ0), 19.01.2026.
  54. <span id="zrodlo-54"></span>Michael Nygard / Cognitect, [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions), 15.11.2011.
  55. <span id="zrodlo-55"></span>ADR GitHub org, [MADR](https://adr.github.io/madr/) oraz [wydania adr/madr](https://github.com/adr/madr/releases), MADR 4.0.0 z 17.09.2024 (nadal najnowsze 9.12.2026).
  56. <span id="zrodlo-56"></span>Kaleta, [commit f800dcf: docs(checklist): ask whether a change alters an existing ADR](https://github.com/DawidAdamski/kaleta/commit/f800dcfcc7a0a42f677bec1be6178ca60301eb35), PR #473, 9.12.2026.
  57. <span id="zrodlo-57"></span>Kent Beck / Addison-Wesley (Pearson), [Test Driven Development: By Example](https://www.informit.com/store/test-driven-development-by-example-9780321146533), 8.11.2002 (copyright 2003).
  58. <span id="zrodlo-58"></span>Kaleta, [docs/plans/README.md](https://github.com/DawidAdamski/kaleta/blob/v0.11.0/docs/plans/README.md), tag v0.11.0, stan na 9.12.2026: cykl życia i szablon planu.
  59. <span id="zrodlo-59"></span>Patoarchitekci, [„Sześć plików do jednego buga? Spec Kit pod lupą”, odc. 205](https://www.youtube.com/watch?v=VwosIpNC5nI), 9.10.2026.
  60. <span id="zrodlo-60"></span>Patoarchitekci, [„Technology Radar Vol. 35: koniec teatrzyku z code review?”, odc. 212](https://www.youtube.com/watch?v=3RobTq4vUU4), 27.11.2026.
  61. <span id="zrodlo-61"></span>AGENTS.md, [agents.md](https://agents.md/), stan na 9.12.2026.
  62. <span id="zrodlo-62"></span>Linux Foundation, [Linux Foundation Announces the Formation of the Agentic AI Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation), 9.12.2025.
  63. <span id="zrodlo-63"></span>Anthropic, [How Claude remembers your project](https://code.claude.com/docs/en/memory), stan na 9.12.2026.
  64. <span id="zrodlo-64"></span>GitHub Docs, [Adding repository custom instructions for GitHub Copilot](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions), stan na 9.12.2026.
  65. <span id="zrodlo-65"></span>GitHub, [spec-kit: templates/commands/constitution.md](https://github.com/github/spec-kit/blob/main/templates/commands/constitution.md), stan na 9.12.2026.
  66. <span id="zrodlo-66"></span>Anthropic, [Claude Science, an AI workbench for scientists](https://www.anthropic.com/news/claude-science-ai-workbench), 30.06.2026 (beta; od 3.12.2026 dostępne w Claude).
  67. <span id="zrodlo-67"></span>Brian Suchy, Jim Quinn, Elise Ewing, Oliver Newth, Dave Rensin / Google Open Source Blog, [Introducing the Elephant-Goldfish Model plugin: scaling design-driven AI software development](https://opensource.googleblog.com/2026/10/introducing-elephant-goldfish-model-plugin.html), 22.10.2026 (repozytorium: [google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model)).
  68. <span id="zrodlo-68"></span>Google, [Error Prone](https://errorprone.info/), b.d., stan na 9.12.2026
  69. <span id="zrodlo-69"></span>SpotBugs, [spotbugs.github.io](https://spotbugs.github.io/), b.d., stan na 9.12.2026
  70. <span id="zrodlo-70"></span>Checkstyle, [checkstyle.org](https://checkstyle.org/), b.d., stan na 9.12.2026
  71. <span id="zrodlo-71"></span>ArchUnit, [archunit.org](https://www.archunit.org/), b.d., stan na 9.12.2026
  72. <span id="zrodlo-72"></span>Astral, [Ruff](https://docs.astral.sh/ruff/), b.d., stan na 9.12.2026
  73. <span id="zrodlo-73"></span>mypy, [mypy-lang.org](https://mypy-lang.org/), b.d., stan na 9.12.2026
  74. <span id="zrodlo-74"></span>Microsoft, [Pyright](https://github.com/microsoft/pyright), b.d., stan na 9.12.2026
  75. <span id="zrodlo-75"></span>Import Linter, [dokumentacja](https://import-linter.readthedocs.io/en/stable/), b.d., stan na 9.12.2026
  76. <span id="zrodlo-76"></span>Hypothesis, [dokumentacja](https://hypothesis.readthedocs.io/en/latest/), b.d., stan na 9.12.2026
  77. <span id="zrodlo-77"></span>Rust Project, [Clippy](https://doc.rust-lang.org/clippy/), b.d., stan na 9.12.2026
  78. <span id="zrodlo-78"></span>Embark Studios, [cargo-deny](https://embarkstudios.github.io/cargo-deny/), b.d., stan na 9.12.2026
  79. <span id="zrodlo-79"></span>RustSec, [cargo-audit](https://github.com/rustsec/rustsec/tree/main/cargo-audit), b.d., stan na 9.12.2026
  80. <span id="zrodlo-80"></span>Rust Project, [Miri](https://github.com/rust-lang/miri), b.d., stan na 9.12.2026
  81. <span id="zrodlo-81"></span>Go Project, [cmd/vet](https://pkg.go.dev/cmd/vet), b.d., stan na 9.12.2026 (strona dla Go 1.27.5).
  82. <span id="zrodlo-82"></span>Staticcheck, [staticcheck.dev](https://staticcheck.dev/), b.d., stan na 9.12.2026
  83. <span id="zrodlo-83"></span>golangci-lint, [golangci-lint.run](https://golangci-lint.run/), b.d., stan na 9.12.2026
  84. <span id="zrodlo-84"></span>Go Project, [Go Vulnerability Management](https://go.dev/doc/security/vuln/), b.d., stan na 9.12.2026
  85. <span id="zrodlo-85"></span>Go Project, [Data Race Detector](https://go.dev/doc/articles/race_detector), b.d., stan na 9.12.2026
  86. <span id="zrodlo-86"></span>Go Project, [Go Fuzzing](https://go.dev/doc/security/fuzz/), b.d., stan na 9.12.2026
  87. <span id="zrodlo-87"></span>LLVM, [Clang-Tidy](https://clang.llvm.org/extra/clang-tidy/), b.d., stan na 9.12.2026
  88. <span id="zrodlo-88"></span>Cppcheck, [cppcheck.sourceforge.io](https://cppcheck.sourceforge.io/), b.d., stan na 9.12.2026
  89. <span id="zrodlo-89"></span>LLVM, [AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html), b.d., stan na 9.12.2026
  90. <span id="zrodlo-90"></span>LLVM, [UndefinedBehaviorSanitizer](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html), b.d., stan na 9.12.2026
  91. <span id="zrodlo-91"></span>LLVM, [ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html), b.d., stan na 9.12.2026
  92. <span id="zrodlo-92"></span>LLVM, [libFuzzer](https://llvm.org/docs/LibFuzzer.html), b.d., stan na 9.12.2026
  93. <span id="zrodlo-93"></span>Semgrep, [dokumentacja](https://docs.semgrep.dev/), b.d., stan na 9.12.2026
  94. <span id="zrodlo-94"></span>GitHub, [CodeQL](https://codeql.github.com/), b.d., stan na 9.12.2026
  95. <span id="zrodlo-95"></span>ZAP by Checkmarx, [zaproxy.org](https://www.zaproxy.org/), b.d., stan na 9.12.2026
  96. <span id="zrodlo-96"></span>Kaleta, [plan restyle-fidelity-shell-dashboard](https://github.com/DawidAdamski/kaleta/blob/v0.11.0/docs/plans/archive/restyle-fidelity-shell-dashboard.md), zarchiwizowany 20.09.2026, i [scripts/restyle_fidelity.py](https://github.com/DawidAdamski/kaleta/blob/v0.11.0/scripts/restyle_fidelity.py).
  97. <span id="zrodlo-97"></span>Fleischer, Matrosov, Carlini, Nasr / Anthropic Frontier Red Team, [Finding logic bugs without general-purpose bug oracles](https://www.anthropic.com/research/finding-logic-bugs), 2.12.2026.
  98. <span id="zrodlo-98"></span>Abujadallah, Arabat, Sayagh, [Understanding the Rejection of Fixes Generated by Agentic Pull Requests: Insights from the AIDev Dataset](https://arxiv.org/abs/2606.13468), arXiv, 11.06.2026.
  99. <span id="zrodlo-99"></span>Lisanne Bainbridge, [Ironies of Automation](https://gwern.net/doc/sociology/technology/1983-bainbridge.pdf), Automatica 19(6), 1983, s. 775–779, sekcja 1.1.3.
  100. <span id="zrodlo-100"></span>Anthropic, [Auto mode is now the default in Claude Code for Pro, Max, Ultra, and Team plans](https://claude.com/resources/articles/auto-mode-default-in-claude-code), 7.08.2026.
  101. <span id="zrodlo-101"></span>Joel S. Warm, Raja Parasuraman, Gerald Matthews, [Vigilance Requires Hard Mental Work and Is Stressful](https://doi.org/10.1518/001872008X312152), Human Factors 50(3), 2008, s. 433–441.
  102. <span id="zrodlo-102"></span>Neil Perry, Megha Srivastava, Deepak Kumar, Dan Boneh, [Do Users Write More Insecure Code with AI Assistants?](https://doi.org/10.1145/3576915.3623157), ACM CCS 2023, s. 2785–2799.
  103. <span id="zrodlo-103"></span>Chris F. Kemerer, Mark C. Paulk, [The Impact of Design and Code Reviews on Software Quality: An Empirical Study Based on PSP Data](https://doi.org/10.1109/TSE.2009.27), IEEE Transactions on Software Engineering 35(4), 2009, s. 534–550.
  104. <span id="zrodlo-104"></span>Martin S. Hagger i in., [A Multilab Preregistered Replication of the Ego-Depletion Effect](https://doi.org/10.1177/1745691616652873), Perspectives on Psychological Science 11(4), 2016, s. 546–573.
  105. <span id="zrodlo-105"></span>Andreas Glöckner, [The irrational hungry judge effect revisited: Simulations reveal that the magnitude of the effect is overestimated](https://doi.org/10.1017/S1930297500004812), Judgment and Decision Making 11(6), 2016, s. 601–610.
  106. <span id="zrodlo-106"></span>Robert Krzaczyński / InfoQ, [Anthropic Outlines its AI-Powered Code Review Process for Claude Code](https://www.infoq.com/news/2026/11/claude-code-review/), 15.11.2026 (omówienie wpisu Anthropic).
  107. <span id="zrodlo-107"></span>Patoarchitekci, [„Kto się podpisze pod kodem od AI? SDLC, koszty i harness”, odc. 202](https://www.youtube.com/watch?v=2hLtron9OwQ), 18.09.2026.
  108. <span id="zrodlo-108"></span>Przemek Smyrdek / Opanuj.AI, [Zielone CI to nie dowód. Jak sprawdzać PR napisany przez agenta](https://opanuj.ai/blog/zielone-ci-to-nie-dowod-weryfikacja-kodu-agenta/), 24.11.2026.
  109. <span id="zrodlo-109"></span>Johner Institut, [Safety classes according to IEC 62304](https://blog.johner-institute.com/iec-62304-medical-software/safety-class-iec-62304/), b.d., stan na 9.12.2026 (opis normy IEC 62304:2006+A1:2015; tekst normy płatny).
  110. <span id="zrodlo-110"></span>Unia Europejska / Future of Life Institute, [AI Act, art. 14 „Human oversight”](https://artificialintelligenceact.eu/article/14/), b.d., stan na 9.12.2026 (rozporządzenie (UE) 2024/1689).
  111. <span id="zrodlo-111"></span>Unia Europejska / Future of Life Institute, [AI Act, załącznik III](https://artificialintelligenceact.eu/annex/3/), b.d., stan na 9.12.2026 (rozporządzenie (UE) 2024/1689).
  112. <span id="zrodlo-112"></span>Kaleta, [docs/goal-mode.md](https://github.com/DawidAdamski/kaleta/blob/v0.11.0/docs/goal-mode.md), tag v0.11.0, stan na 9.12.2026, sekcja „What the gate does NOT protect against”.
  113. <span id="zrodlo-113"></span>GitGuardian, [The State of Secrets Sprawl 2026](https://blog.gitguardian.com/the-state-of-secrets-sprawl-2026/), 17.03.2026.
  114. <span id="zrodlo-114"></span>GitGuardian, [State of Secrets Sprawl Report 2025](https://www.gitguardian.com/state-of-secrets-sprawl-report-2025) i [wpis](https://blog.gitguardian.com/the-state-of-secrets-sprawl-2025/), 11.03.2025.
  115. <span id="zrodlo-115"></span>Gitleaks, [github.com/gitleaks/gitleaks](https://github.com/gitleaks/gitleaks), b.d., stan na 9.12.2026
  116. <span id="zrodlo-116"></span>GitHub Docs, [About push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection), b.d., stan na 9.12.2026
  117. <span id="zrodlo-117"></span>Simon Willison, [External sandboxes for coding agents](https://simonwillison.net/2026/Nov/17/external-sandboxes-for-coding-agents/), 17.11.2026.
  118. <span id="zrodlo-118"></span>Kaleta, [PR #469: ci(security): narrow the review token, stop workflow injection, scan for secrets](https://github.com/DawidAdamski/kaleta/pull/469), 9.12.2026.
  119. <span id="zrodlo-119"></span>Komisja Europejska, [Cyber Resilience Act](https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act) i [komunikat z 11.09.2026](https://commission.europa.eu/news-and-media/news/safer-and-more-secure-digital-products-2026-09-11_en), 11.09.2026.
  120. <span id="zrodlo-120"></span>Unia Europejska, [Rozporządzenie (UE) 2024/2847 (Cyber Resilience Act), załącznik I część II pkt 1](https://publications.europa.eu/resource/oj/L_202402847), Dz.U. L 2024/2847, 20.11.2024. Brzmienie: identyfikacja i dokumentowanie komponentów, „including by drawing up a software bill of materials in a commonly used and machine-readable format covering at the very least the top-level dependencies”. SBOM nie musi być publiczny (motyw 77, załącznik VII pkt 8).
  121. <span id="zrodlo-121"></span>ENISA, [Technical Advisory for Software Bill of Materials](https://www.enisa.europa.eu/sites/default/files/2026-10/ENISA%20Technical%20Advisory%20-%20Software%20Bill%20of%20Materials%20-%20v1.10.pdf), październik 2026.
  122. <span id="zrodlo-122"></span>SLSA Community, [Announcing SLSA v1.2](https://slsa.dev/blog/2025/11/announce-slsa-v1.2), 24.11.2025 (spec: [slsa.dev/spec](https://slsa.dev/spec/)).
  123. <span id="zrodlo-123"></span>Sigstore, [dokumentacja](https://docs.sigstore.dev/), b.d., stan na 9.12.2026
  124. <span id="zrodlo-124"></span>Docker Docs, [SBOM attestations](https://docs.docker.com/build/metadata/attestations/sbom/), stan z 10.12.2026.
  125. <span id="zrodlo-125"></span>GitHub Docs, [About Dependabot version updates](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-version-updates), b.d., stan na 9.12.2026
  126. <span id="zrodlo-126"></span>GitHub Changelog, [Prioritize Dependabot alerts with reachability analysis](https://blog.github.com/changelog/2026-10-28-prioritize-dependabot-alerts-with-reachability-analysis/), 28.10.2026 (docs: [About reachability analysis](https://docs.github.com/en/code-security/concepts/supply-chain-security/about-reachability-analysis-for-dependabot-alerts)).
  127. <span id="zrodlo-127"></span>Mend, [Renovate docs](https://docs.renovatebot.com/), b.d., stan na 9.12.2026
  128. <span id="zrodlo-128"></span>Claudio Masolo / InfoQ, [GitHub Actions Lockfiles Reach GA to Secure Workflow Dependencies](https://www.infoq.com/news/2026/11/github-actions-lockfiles-ga/), 6.11.2026 (GA 28.10.2026 wg [changelogu GitHuba](https://github.blog/changelog/2026-10-28-github-actions-workflow-lockfiles-are-generally-available/)).
  129. <span id="zrodlo-129"></span>Patoarchitekci, [„AI-assisted development w praktyce: na przykładzie Open Mercato z Piotrem Karwatką”, odc. 197](https://www.youtube.com/watch?v=h4vFCXzH9VU), 5.06.2026.
  130. <span id="zrodlo-130"></span>Patrick Moorhead, Sean Lopp, Moon Chung / NVIDIA Technical Blog, [Use NVIDIA NeMo to Turn Agent Failures into Tests and Harness Fixes](https://developer.nvidia.com/blog/use-nvidia-nemo-to-turn-agent-failures-into-tests-and-harness-fixes/), 4.11.2026.
  131. <span id="zrodlo-131"></span>Peng Xia i in., [RRSI: Regularized Recursive Self-Improvement of Agent Harnesses](https://arxiv.org/abs/2609.24972), arXiv 2609.24972, v1 21.09.2026, v3 4.10.2026.
  132. <span id="zrodlo-132"></span>OpenSSF, [Scorecard](https://scorecard.dev/), b.d., stan na 9.12.2026
  133. <span id="zrodlo-133"></span>Google, [Open Source Insights (deps.dev)](https://docs.deps.dev/), b.d., stan na 9.12.2026
  134. <span id="zrodlo-134"></span>Datadog Security Labs, [Introducing Supply-Chain Firewall](https://securitylabs.datadoghq.com/articles/introducing-supply-chain-firewall/), 6.12.2024. Aktualna wersja: [repozytorium](https://github.com/DataDog/supply-chain-firewall), v4.2.2 z 11.12.2026.
  135. <span id="zrodlo-135"></span>Janusz Marcinkowski / Atos, [The real AI debate: Intelligence vs power](https://www.atos.ai/en/news-insights/blog/real-ai-debate-intelligence-vs-power), blog Atos, 30.07.2026.
  136. <span id="zrodlo-136"></span>Databricks, [One attempt isn't enough: letting coding agents try again changes the leaderboard](https://www.databricks.com/blog/one-attempt-isnt-enough-letting-coding-agents-try-again-changes-leaderboard), 3.12.2026.
  137. <span id="zrodlo-137"></span>Arjun Panickssery, Samuel R. Bowman, Shi Feng, [LLM Evaluators Recognize and Favor Their Own Generations](https://arxiv.org/abs/2404.13076), arXiv 2404.13076, 15.04.2024; NeurIPS 2024.
  138. <span id="zrodlo-138"></span>Addy Osmani / Anthropic, [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/), 16.11.2026.
  139. <span id="zrodlo-139"></span>Arjun Iyer / The New Stack, [Building an agentic software factory? Start with the sensor.](https://thenewstack.io/agentic-software-factory-sensor/), 24.10.2026 (tekst sponsorowany przez Signadot). Źródła pierwotne: Addy Osmani, [Software Factories, Light and Dark](https://addyosmani.com/blog/software-factories/), 20.07.2026; Anthropic, [Redesigning source control](https://www.anthropic.com/engineering/redesigning-source-control), 13.10.2026; StrongDM, [Software factory](https://factory.strongdm.ai/), 6.02.2026.
  140. <span id="zrodlo-140"></span>Runta, [Introducing FrontierHarness Eval v1.1](https://runta.com/blog/introducing-frontierharness-eval-v1-1/), 17.11.2026 (benchmark Runta i Baseten).
  141. <span id="zrodlo-141"></span>OWASP GenAI Security Project, [2026 Top 10 Critical Security Risks for LLM Applications](https://genai.owasp.org/top-10-for-llm-applications-2026/), 1.09.2026 (data wg [ogłoszenia OWASP](https://genai.owasp.org/2026/09/01/owasp-genai-security-project-unveils-2026-top-10-for-llm-applications-new-agent-control-standard-and-sponsors-as-community-tops-30000-members/)).
  142. <span id="zrodlo-142"></span>OWASP GenAI Security Project, [Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/), 2025 (tłumaczenia z 12.03.2025).
  143. <span id="zrodlo-143"></span>OWASP GenAI Security Project, [Top 10 for Agentic Applications 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/), 9.12.2025 (data wg ogłoszenia OWASP).
  144. <span id="zrodlo-144"></span>Mark Silvester / InfoQ, [GitHub Makes Agentic Workflows Generally Available with Isolation and Budget Controls](https://www.infoq.com/news/2026/11/github-agentic-workflows-ga/), 11.11.2026 (GA wg changelogu GitHuba: 28.10.2026).
  145. <span id="zrodlo-145"></span>Anthropic, [Investigating unintended model actions in our evaluations and internal use](https://www.anthropic.com/research/investigating-unintended-model-actions), 9.10.2026.
  146. <span id="zrodlo-146"></span>Aikido Security (Rein Daelman), [PromptPwnd: prompt injection in GitHub Actions AI agents](https://www.aikido.dev/blog/promptpwnd-github-actions-ai-agents), 4.12.2025.
  147. <span id="zrodlo-147"></span>Isbarov, Suleymanov, Shumailov, Kantarcioglu, [GitInject: Real-World Prompt Injection Attacks in AI-Powered CI/CD Pipelines](https://arxiv.org/abs/2606.09935), arXiv, v1 7.06.2026, v2 2.11.2026.
  148. <span id="zrodlo-148"></span>Nx, [s1ngularity postmortem](https://nx.dev/blog/s1ngularity-postmortem), 5.09.2025.
  149. <span id="zrodlo-149"></span>Anthropic, [claude-code-action: src/github/operations/git-config.ts](https://github.com/anthropics/claude-code-action/blob/v1.0.298/src/github/operations/git-config.ts) i [docs/security.md](https://github.com/anthropics/claude-code-action/blob/v1.0.298/docs/security.md), b.d., stan na 9.12.2026: w domyślnym trybie akcja wpisuje token do adresu `origin`. Opis dotyczy wydania v1.0.298; od 14.12.2026 w gałęzi main token nie trafia już do `.git/config` w trakcie sesji.
  150. <span id="zrodlo-150"></span>GitHub Docs, [Script injections](https://docs.github.com/en/actions/concepts/security/script-injections#understanding-the-risk-of-script-injections), b.d., stan na 9.12.2026.
  151. <span id="zrodlo-151"></span>rhysd, [actionlint](https://github.com/rhysd/actionlint), b.d., stan na 9.12.2026: linter plików workflowów GitHub Actions.
  152. <span id="zrodlo-152"></span>GitHub, [Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/), 28.10.2026.
  153. <span id="zrodlo-153"></span>Allen Hutchison, [The Agent That Never Merges](https://allen.hutchison.org/2026/09/08/the-agent-that-never-merges/), 8.09.2026 (repo: github.com/Vycari/maintainerd, MIT).
  154. <span id="zrodlo-154"></span>Cenrax, [researchswarm](https://github.com/Cenrax/researchswarm), b.d., stan na 9.12.2026 (MIT, ok. 25 gwiazdek, 10 commitów).
  155. <span id="zrodlo-155"></span>Google DeepMind, [Introducing CodeMender: an AI agent for code security](https://deepmind.google/blog/introducing-codemender-an-ai-agent-for-code-security/), 6.10.2025.
  156. <span id="zrodlo-156"></span>DARPA, [AIxCC results](https://www.darpa.mil/news/2025/aixcc-results), 8.08.2025.
  157. <span id="zrodlo-157"></span>Leela Kumili / InfoQ, [Uber Autoclean Removes 1 Million Lines of Stale Code and 16,000 Feature Flags](https://www.infoq.com/news/2026/12/uber-autoclean-flag-cleanup/), 4.12.2026.
  158. <span id="zrodlo-158"></span>Argo Project, [Argo Rollouts: Analysis & Progressive Delivery](https://argoproj.github.io/argo-rollouts/features/analysis/), b.d., stan na 9.12.2026
  159. <span id="zrodlo-159"></span>Flux / CNCF, [Flagger](https://docs.flagger.app/) i [Deployment strategies](https://docs.flagger.app/usage/deployment-strategies), b.d., stan na 9.12.2026
  160. <span id="zrodlo-160"></span>Google Cloud, [Designing better loops: how to build reliable guardrails for multi-agent coding](https://cloud.google.com/blog/topics/developers-practitioners/designing-better-loops-how-to-build-reliable-guardrails-for-multi-agent-coding/), 12.12.2026.
  161. <span id="zrodlo-161"></span>OpenRouter, [State of AI 2026](https://openrouter.ai/state-of-ai/2026), 2026.
---
