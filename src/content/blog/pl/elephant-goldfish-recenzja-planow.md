---
title: "Elephant i Goldfish: jak recenzować plany AI świeżymi oczami"
description: "Autor nie zrecenzuje własnego planu, bo wie, co miał na myśli. Model w długiej rozmowie ma ten sam problem. Rozkładam na części metodę, którą Google udostępnił jako open source."
pubDate: 2026-12-28
tags: [ai, agenci, planowanie, recenzja]
draft: false
levels:
  - name: "Powierzchnia"
    audience: "Dla każdego, kto planuje projekty z pomocą AI"
    body: |
      Najtrudniej znaleźć błąd we własnym planie. Czytasz go i widzisz to, co miałeś na myśli, a nie to, co napisałeś. Model językowy, który przez godzinę rozmawiał z Tobą o projekcie, ma dokładnie ten sam problem. Elephant-Goldfish Model, w skrócie EGM, to metoda i otwarty plugin od zespołu z Google, który rozdziela pisanie planu i jego recenzję między agentów z pamięcią i bez niej.

      Tekst ma cztery poziomy. Pierwszy tłumaczy ideę. Drugi pokazuje, jak z tego korzystać na co dzień. Trzeci rozbiera mechanizm i jego ograniczenia. Czwarty zbiera badania, które tłumaczą, dlaczego to działa, i te, które studzą entuzjazm.

      <figure>
      <img src="/media/blog/elephant-goldfish-recenzja-planow/egm-naglowek.jpg" alt="Ilustracja: duży granatowy słoń siedzi przy biurku i czyta kartkę, obok w okrągłym akwarium pływa czerwona złota rybka" loading="lazy">
      <figcaption>Słoń pamięta wszystko i pisze plan. Złota rybka widzi tylko dokument.</figcaption>
      </figure>

      Klątwa wiedzy to zjawisko opisane w ekonomii jeszcze w 1989 roku: kto wie więcej, nie potrafi „zapomnieć” swojej wiedzy, gdy ocenia, co zrozumie ktoś mniej poinformowany <a class="ref" href="#zrodlo-1">[1]</a>. Dlatego autor tekstu przeocza dziury w tekście. Dopowiada je sobie w głowie.

      Model językowy w długiej rozmowie wpada w tę samą pułapkę i dokłada do niej swoją. Wszystko, co padło w rozmowie, uważa za oczywiste, więc nie zauważy, że w planie tego brakuje. Autorzy EGM piszą, że recenzenci bez tej rozmowy nie dzielą z autorem planu jego „martwych pól” <a class="ref" href="#zrodlo-2">[2]</a>. Do tego, gdy polecenie pada w kilku turach rozmowy, a nie w jednej wiadomości, model trzyma się swoich wczesnych założeń i przedwczesnych odpowiedzi <a class="ref" href="#zrodlo-3">[3]</a>.

      <aside class="ramka ramka-pojecie">
      <p class="ramka-tytul">Pojęcie: kontekst, agent i subagent</p>

      **Kontekst** to wszystko, co model widzi w danej chwili: instrukcje, całą dotychczasową rozmowę, wczytane pliki. Składa się z tokenów, czyli kawałków tekstu, na które model dzieli słowa <a class="ref" href="#zrodlo-4">[4]</a>.

      **Agent** to model, który nie tylko odpowiada, ale sam korzysta z narzędzi: czyta pliki, uruchamia polecenia, zapisuje wyniki.

      **Subagent** to osobny agent uruchomiony przez głównego do jednego zadania, z czystym kontekstem. Nie widzi rozmowy głównego agenta, a na koniec oddaje mu krótkie podsumowanie <a class="ref" href="#zrodlo-4">[4]</a>. W EGM często zamiast podsumowania oddaje plik z raportem <a class="ref" href="#zrodlo-5">[5]</a>. Na tym opiera się cały EGM.

      </aside>

      EGM rozwiązuje to podziałem ról <a class="ref" href="#zrodlo-6">[6]</a>:

      - **Słoń** (elephant) prowadzi z Tobą rozmowę, zna kontekst projektu i pisze plan.
      - **Złote rybki** (goldfish) to recenzenci, którzy dostają tylko gotowy dokument i materiały, na które się powołuje. Nie widzą rozmowy, więc nie wiedzą, „co autor miał na myśli”. Jeśli czegoś nie ma w planie, dla nich tego nie ma.
      - **Ty** podejmujesz decyzje i zatwierdzasz plan, zanim ktokolwiek zacznie budować.

      To samo robi się od dawna bez AI: dajesz plan komuś, kogo nie było na spotkaniu, i pytasz, co zrozumiał. Już w 1976 roku Michael Fagan z IBM zalecał, żeby inspekcję kodu prowadził moderator z niezwiązanego projektu <a class="ref" href="#zrodlo-7">[7]</a>. EGM robi z tej praktyki powtarzalny proces dla agentów.

      <figure>
      <a class="fig-zoom" href="/media/blog/elephant-goldfish-recenzja-planow/egm-role.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/elephant-goldfish-recenzja-planow/egm-role.svg" alt="Trzy role w EGM: słoń zna rozmowę i pisze plan, złote rybki widzą tylko dokument i szukają luk, człowiek decyduje i zatwierdza" loading="lazy"></a>
      <figcaption>Rys. 1. Kto co widzi w EGM.</figcaption>
      </figure>

      <aside class="ramka ramka-ciekawostka">
      <p class="ramka-tytul">Ciekawostka</p>

      Złote rybki naprawdę pamiętają dłużej niż trzy sekundy. Autorzy EGM piszą o tym sami w przypisie i dodają, że prawda zepsułaby metaforę <a class="ref" href="#zrodlo-8">[8]</a>.

      </aside>
  - name: "Nurkowanie"
    audience: "Dla osoby, która planuje z AI wdrożenia, funkcje albo procesy"
    body: |
      **Skąd się wziął.** Ideę opisał Dave Rensin w eseju „Elephants, Goldfish, and the New Golden Age of Software Engineering” <a class="ref" href="#zrodlo-9">[9]</a>. Plugin powstał najpierw na potrzeby inżynierów Google, a 22 października 2026 Google ogłosił go jako open source na licencji Apache 2.0 <a class="ref" href="#zrodlo-2">[2]</a>. Autorzy wpisu piszą, że z AI często automatycznie skalujemy własne błędy, zamiast po prostu szybciej pisać kod. Przytaczają też hasło z eseju Rensina, który jest współautorem wpisu: „Design is the new code” <a class="ref" href="#zrodlo-2">[2]</a>. Repozytorium leży w organizacji Google, ale ma dopisek, że to nie jest oficjalnie wspierany produkt Google <a class="ref" href="#zrodlo-6">[6]</a>.

      **Jak wygląda praca.** Dokumentacja opisuje pięć kroków <a class="ref" href="#zrodlo-10">[10]</a>:

      1. **Burza mózgów.** Rozmawiasz ze słoniem o wymaganiach, a złote rybki testują sam pomysł, zanim powstanie dokument.
      2. **Szkic.** Słoń pisze plan sekcja po sekcji i po każdej czeka na Twoją opinię.
      3. **Recenzja.** Złote rybki czytają gotowy plan w kilku etapach. W trybie interaktywnym po każdym etapie dostajesz raport w pliku i decydujesz: dalej, poprawka albo pauza <a class="ref" href="#zrodlo-11">[11]</a>. Możesz też zlecić słoniowi rozstrzygnięcie uwag: klasyfikuje każde znalezisko, czyli proponuje poprawkę, kwestionuje je, eskaluje do Ciebie albo odrzuca. Zakwestionowanie musi dać się sprawdzić. „Tak miało być” nie jest dowodem <a class="ref" href="#zrodlo-12">[12]</a>.
      4. **Recenzja człowieka.** Plan idzie do kolegi jak każdy dokument projektowy.
      5. **Budowa.** Dopiero zatwierdzony plan idzie do wykonania.

      **Kto recenzuje.** Każda złota rybka ma jedną rolę i własną listę pytań <a class="ref" href="#zrodlo-13">[13]</a>:

      | Recenzent | Pyta o |
      |---|---|
      | Zoom Out | czy da się prościej, czy czegoś nie budujesz na zapas |
      | Design Critic | ryzyka, wąskie gardła, twierdzenia bez dowodu |
      | Comprehension | czy nowa osoba w zespole zrozumie każdą sekcję |
      | Implementation Readiness | czy programista wie, co, gdzie i jak napisać, bez zgadywania |
      | Codebase Details | czy plan zgadza się z istniejącym kodem |
      | Inventive Catalyst | czy plan nie zgadza się na fałszywy kompromis |
      | Structural | czy dokument ma porządek i szablon |
      | Style | czy tekst jest zwięzły, a twierdzenia mają pokrycie |

      Ciekawy jest recenzent Comprehension. Najpierw musi własnymi słowami streścić, co dokument proponuje i jak według niego działa obecny system. Sekcja, której nie potrafi streścić, dostaje najwyższą wagę błędu <a class="ref" href="#zrodlo-13">[13]</a>. To prosty test na klątwę wiedzy.

      **Spróbuj sam.** Najprościej zacząć od planu, który już masz: dokumentu projektowego, planu wdrożenia albo specyfikacji funkcji. Kod źródłowy, dokumentacja i instrukcja instalacji są na GitHubie, w repozytorium [google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model) <a class="ref" href="#zrodlo-6">[6]</a>, a przewodnik po metodzie na [egm.dev](https://egm.dev/guide/) <a class="ref" href="#zrodlo-14">[14]</a>. W Claude Code instalacja to dwie komendy <a class="ref" href="#zrodlo-15">[15]</a>:

      ```
      claude plugin marketplace add google/elephant-goldfish-model
      claude plugin install egm@egm
      ```

      Potem w sesji Claude Code wpisujesz `/egm:egm-review` ze ścieżką do pliku i wybierasz tryb interaktywny, żeby po każdym etapie zobaczyć raport i zdecydować, co dalej <a class="ref" href="#zrodlo-11">[11]</a>. W Codex CLI odpowiedniki to `codex plugin marketplace add google/elephant-goldfish-model` i `codex plugin add egm@egm`, a w Antigravity `agy plugin install https://github.com/google/elephant-goldfish-model` <a class="ref" href="#zrodlo-15">[15]</a>. Przewodnik zaznacza, że trzeba zainstalować cały plugin, a nie same skille, bo recenzja potrzebuje osobnych recenzentów ze świeżym kontekstem <a class="ref" href="#zrodlo-15">[15]</a>. Wbudowany proces szkicu i recenzji jest pisany pod oprogramowanie. Inny dokument, np. ofertę albo procedurę, recenzujesz przez `/egm:egm-review-loop`, w którym sam wybierasz recenzentów i standardy <a class="ref" href="#zrodlo-14">[14]</a>. Do małych zmian, poprawek specyfikacji i drobnych błędów jest wersja lżejsza, `egm-lite` <a class="ref" href="#zrodlo-6">[6]</a>.

      Pierwszą recenzję polecam zrobić na planie, który już wdrożyłeś i wiesz, co w nim poszło źle. Od razu zobaczysz, ile z tych problemów złote rybki wyłapałyby przed startem, a ile uwag to szum.

      **Ile to kosztuje.** Pełna recenzja to co najmniej 10 subagentów. Autorzy podają dwa pomiary <a class="ref" href="#zrodlo-16">[16]</a>. W Claude Code recenzja planu na 169 linii, bez części implementacyjnej, czyli cztery etapy z pięciu i sześciu recenzentów, zużyła razem ok. 176 tys. tokenów, nie licząc głównej sesji. W Antigravity cały przebieg, razem z burzą mózgów i szkicem, zużył ok. 310 tys. tokenów. To nie jest narzędzie do poprawki literówki.

      <aside class="ramka ramka-praktyka">
      <p class="ramka-tytul">Z mojej pracy: przeglądy planów RedPulse</p>

      Każdy plan wdrożenia, który przygotowuje mój agent, przechodzi przez przegląd EGM, zanim go zobaczę. 17 listopada notatka zbiorcza i cztery plany dla RedPulse (analityka, SEO, newsletter, automat blog→LinkedIn) dostały po deduplikacji 55 uwag: 6 krytycznych, 27 ważnych i 22 drobne. Krytyczne to m.in. kolejność kroków, której nie dało się wykonać, błąd w polityce prywatności i to, że żaden plan nie odpowiadał za pisanie artykułów, choć blog nie miał wtedy jeszcze żadnego. Tego samego dnia przy planie zmiany cennika jedna uwaga była błędna: recenzent gotowości do wdrożenia napisał, że w brand booku nie ma ceny 300 zł. Agent, który składał raport, sprawdził plik i znalazł ją w linii 195 (plan podnosił ją potem do 350 zł). Złota rybka też się myli. Dlatego każde znalezisko sprawdzam, zanim cokolwiek zmienię.

      </aside>
  - name: "Głębia"
    audience: "Dla inżyniera, który chce zrozumieć mechanizm albo zbudować coś podobnego"
    body: |
      **Recenzja w etapach.** Komenda `egm-review` prowadzi pięć etapów, każdy z innym zestawem recenzentów i innym wycinkiem dokumentu <a class="ref" href="#zrodlo-11">[11]</a>:

      <figure>
      <a class="fig-zoom" href="/media/blog/elephant-goldfish-recenzja-planow/egm-etapy.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/elephant-goldfish-recenzja-planow/egm-etapy.svg" alt="Pięć etapów recenzji EGM: zoom out z TRIZ, test zrozumienia bez kontekstu, krytyka projektu i struktury, ponowny zoom out, gotowość do implementacji" loading="lazy"></a>
      <figcaption>Rys. 2. Etapy recenzji. Po każdym raport w pliku, a w trybie interaktywnym także decyzja człowieka.</figcaption>
      </figure>

      1. **Zoom out** razem z recenzentem Inventive Catalyst (TRIZ, o nim niżej), na całym dokumencie.
      2. **Test zrozumienia.** Recenzent Comprehension dostaje tylko sam dokument, bez żadnych materiałów dodatkowych. To sprawdza, czy plan broni się sam.
      3. **Krytyka:** projekt, struktura i styl.
      4. **Ponowny zoom out,** który sprawdza, czy poprawki z etapów 2 i 3 nie rozdmuchały planu.
      5. **Gotowość do implementacji:** szczegóły, zgodność z kodem i styl.

      **Syntezator.** Między słoniem a recenzentami stoi agent, który zbiera wyniki, usuwa duplikaty, nadaje wagi (Blocker, Major, Nit) i zapisuje jeden raport do pliku. Słoń dostaje ścieżkę do pliku, statusy recenzentów i liczbę uwag w każdej wadze, więc jego kontekst nie puchnie od surowych uwag (Rys. 3). Tak jest tam, gdzie narzędzie pozwala subagentowi uruchamiać kolejnych subagentów. Test zrozumienia zawsze idzie bez syntezatora, bo ten gubiłby streszczenie recenzenta <a class="ref" href="#zrodlo-11">[11]</a>. W Antigravity recenzentów uruchamia sam główny agent <a class="ref" href="#zrodlo-17">[17]</a>. Syntezator może puścić dwie niezależne kopie każdego recenzenta, żeby złapać więcej, bo wyniki modeli nie są powtarzalne. Recenzenta, który padł, uruchamia raz jeszcze, a gdy znowu się nie uda, oznacza go jako „nie uruchomiony”, a nie jako recenzenta bez uwag <a class="ref" href="#zrodlo-5">[5]</a>.

      <figure>
      <a class="fig-zoom" href="/media/blog/elephant-goldfish-recenzja-planow/interaktywne/runda.html" target="_blank" rel="noopener" title="Otwórz interaktywnie (przybliżanie)"><img src="/media/blog/elephant-goldfish-recenzja-planow/egm-runda.svg" alt="Diagram sekwencji jednej rundy recenzji EGM. Ty zlecasz słoniowi recenzję planu. Słoń przekazuje syntezatorowi ścieżkę planu, materiały i listę recenzentów. Syntezator daje każdej złotej rybce osobno plan i jej rolę, równolegle. Rybki oddają surowe uwagi, syntezator usuwa duplikaty, nadaje wagi i zapisuje raport do pliku, a słoniowi oddaje tylko ścieżkę. Słoń pyta Ciebie: dalej, rozstrzygnij, poprawię sam czy pauza. Po decyzji rozstrzygnij słoń ocenia każdą uwagę i proponuje poprawki i eskalacje, a Ty je zatwierdzasz" loading="lazy"></a>
      <figcaption>Rys. 3. Jedna runda recenzji z syntezatorem. Złote rybki nie widzą rozmowy, a słoń nie widzi ich surowych uwag, tylko raport.</figcaption>
      </figure>

      **TRIZ, czyli szukanie fałszywych kompromisów.** TRIZ to metoda wynalazczości Henricha Altszullera oparta na usuwaniu sprzeczności technicznych <a class="ref" href="#zrodlo-18">[18]</a>. Przykład z promptu recenzenta: „większa przepustowość wymaga poświęcenia trwałości” <a class="ref" href="#zrodlo-13">[13]</a>. Recenzent Inventive Catalyst ma katalog 10 wzorców TRIZ i szuka miejsc, w których plan za wcześnie zgodził się na taki kompromis. Każda propozycja musi mieć wypisany koszt uboczny. Jeśli sprzeczności nie ma, recenzent ma odpowiedzieć „No false compromise detected”, zamiast ją wymyślać <a class="ref" href="#zrodlo-13">[13]</a>.

      **Rozjazd dokumentu z kodem.** Komenda `egm-drift-report` porównuje dokumentację z kodem i wypisuje różnice. Autorzy radzą puszczać ją raz w tygodniu. Kto ma rację, dokument czy kod, decyduje człowiek <a class="ref" href="#zrodlo-10">[10]</a>.

      **Granice izolacji.** Świeży kontekst wymaga subagentów. Gdy narzędzie ich nie ma, EGM ma przerwać i powiedzieć użytkownikowi, że recenzja w tym samym kontekście nie jest recenzją złotej rybki <a class="ref" href="#zrodlo-11">[11]</a>. Izolacja nie jest też pełna: świeża rozmowa nie znaczy, że narzędzie nie dołączy recenzentowi swoich plików z instrukcjami. W Codex i Antigravity zgłoszono, że do recenzentów trafiają pliki `AGENTS.md` i `GEMINI.md`. W Claude Code plugin od wersji 2.1.271 wyłącza dołączanie `CLAUDE.md` <a class="ref" href="#zrodlo-17">[17]</a> <a class="ref" href="#zrodlo-19">[19]</a>.

      **Jak to się ma do innych podejść.** Anthropic opisuje subagentów z czystym oknem kontekstowym, którzy oddają tylko skondensowane podsumowanie swojej pracy <a class="ref" href="#zrodlo-4">[4]</a>. EGM to ten sam pomysł zastosowany do recenzji, a syntezator pełni rolę tego podsumowania. Różnica wobec klasycznego LLM-as-a-judge, czyli modelu, który wystawia odpowiedziom innego modelu ocenę w skali <a class="ref" href="#zrodlo-20">[20]</a>: złota rybka nie wystawia oceny punktowej, tylko szuka luk według swojej roli, a werdykt należy do człowieka.

      **Podobny podział ról przy działaniach agenta.** Janusz Marcinkowski z Atos opisuje architekturę z trzema rolami dla agentów, którzy sami podejmują działania <a class="ref" href="#zrodlo-21">[21]</a>. Doer proponuje działanie. Critic je kwestionuje i sprawdza ryzyko, dowody i skutki. Judge decyduje, ile autonomii dać, na podstawie ryzyka, pewności i wpływu. Autor podkreśla, że to nie jest przepływ krok po kroku, tylko system wzajemnej kontroli. Z tej kalibracji wychodzi pięć trybów: pełna autonomia, audyt po fakcie, monitoring na bieżąco, zatwierdzenie przez człowieka przed wykonaniem oraz eskalacja albo zatrzymanie, gdy działanie podlega wetu. Przykład z contact center: krytyczne zgłoszenia idą od razu do człowieka, niepewne czekają na jego zgodę, a powtarzalne agent obsługuje sam <a class="ref" href="#zrodlo-21">[21]</a>. W roboczej wersji pracy sędzią nie jest model językowy, tylko deterministyczna metoda wielokryterialna PROMETHEE II z progami weta: krytyczne ryzyko dla bezpieczeństwa, odwracalności albo zgodności z przepisami blokuje autonomię <a class="ref" href="#zrodlo-22">[22]</a>. To najciekawsza różnica wobec EGM, w którym rozstrzyga człowiek.

      **Jak połączyłbym obie metody.** EGM kończy się na zatwierdzonym planie, a podział ról Marcinkowskiego zaczyna się tam, gdzie agent zaczyna działać. Widzę to jako jeden ciąg:

      1. **Plan przez EGM.** Oprócz kroków plan zapisuje dla każdego z nich reguły dla sędziego: co jest krytycznym ryzykiem, co musi dać się cofnąć i jaki tryb autonomii jest dopuszczalny. Złote rybki sprawdzają te reguły tak samo jak resztę planu, więc luka w nich wychodzi przed wdrożeniem, a nie w trakcie.
      2. **Wdrożenie z podziałem władzy.** Agent wykonawca proponuje kolejne działania z planu, krytyk sprawdza ich ryzyko i dowody, a sędzia przydziela tryb: sam, z audytem, pod obserwacją, za zgodą człowieka albo stop.
      3. **Pomiar realizacji.** Dla każdego kroku planu liczę, ile działań przeszło samodzielnie, ile czekało na zgodę, ile zatrzymało weto i czy wynik spełnia kryteria sukcesu zapisane w planie. Krok, przy którym agent ciągle eskaluje, był w planie opisany gorzej, niż się wydawało.
      4. **Powrót do planu.** Po wdrożeniu raport rozjazdu z EGM porównuje dokument z tym, co powstało <a class="ref" href="#zrodlo-10">[10]</a>. Liczby z kroku 3 pokazują, które sekcje poprawić przed następnym planem.

      Żadna z tych metod nie robi tego połączenia sama. To mój pomysł na to, jak domknąć pętlę: EGM odpowiada na pytanie, czy plan jest dobry, a sędzia z trybami autonomii i pomiar odpowiadają, czy realizacja idzie zgodnie z planem.

      **Czego projekt nie obiecuje.** Przewodnik na egm.dev mówi, że recenzja jest źródłem uwag, a nie dowodem, że plan jest poprawny <a class="ref" href="#zrodlo-14">[14]</a>. Autorzy zastrzegają też, że samo przejście procesu nie dowodzi wzrostu produktywności, i że przy małej, dobrze rozumianej zmianie EGM może się nie opłacić <a class="ref" href="#zrodlo-16">[16]</a>. W dokumentacji uprzedzają też, że recenzenci dadzą „dużo uwag z założenia”, z których trzeba wybrać istotne <a class="ref" href="#zrodlo-10">[10]</a>. Recenzja na andrew.ooo zwraca uwagę, że projekt nie ma opublikowanego benchmarku <a class="ref" href="#zrodlo-23">[23]</a>, a Wavect, że deklarowana popularność to nie to samo co zmierzony spadek liczby błędów <a class="ref" href="#zrodlo-24">[24]</a>.
  - name: "Otchłań"
    audience: "Dla badacza i tych, którzy chcą sprawdzić każde twierdzenie"
    body: |
      Każdy z pięciu elementów EGM ma osobne uzasadnienie w badaniach: recenzent bez rozmowy, świeży kontekst, kilku niezależnych recenzentów, szukanie luk zamiast oceny i test zrozumienia. Część tych badań ma też wyniki, które studzą entuzjazm. Całego wzorca jeszcze nikt nie przetestował, dlatego tabela zbiera dowody element po elemencie, a akapity niżej rozwijają każdy wiersz.

      | Element EGM | Co mówią badania | Zastrzeżenie |
      |---|---|---|
      | recenzent bez rozmowy | samokorekta bez informacji z zewnątrz potrafi pogorszyć wynik <a class="ref" href="#zrodlo-25">[25]</a> | zewnętrzny głos pomaga, gdy jest wiarygodny <a class="ref" href="#zrodlo-26">[26]</a> |
      | świeży kontekst | rozmowa w kilku turach kotwiczy wczesne założenia <a class="ref" href="#zrodlo-3">[3]</a> | świeży kontekst nie usuwa skłonności modelu do własnego stylu <a class="ref" href="#zrodlo-27">[27]</a> |
      | kilku niezależnych recenzentów | niezależne odpowiedzi zebrane razem dają większość zysku <a class="ref" href="#zrodlo-28">[28]</a> | długa debata często nie wygrywa z prostszymi metodami <a class="ref" href="#zrodlo-29">[29]</a> |
      | szukanie luk zamiast oceny | model jako sędzia zgadza się z ludźmi w ponad 80% <a class="ref" href="#zrodlo-20">[20]</a> | ma skrzywienia: pozycji, długości i własnych tekstów <a class="ref" href="#zrodlo-20">[20]</a> |
      | test zrozumienia | autor nie umie „zapomnieć” swojej wiedzy <a class="ref" href="#zrodlo-1">[1]</a> | recenzja kodu w Google ma ten sam cel: zrozumiałość <a class="ref" href="#zrodlo-30">[30]</a> |

      **Model nie poprawi sam siebie bez informacji z zewnątrz.** Huang i współautorzy pokazali, że po jednej rundzie samokorekty GPT-3.5 na zbiorze CommonSenseQA spadł z 75,8% do 38,1%, bo częściej psuł dobre odpowiedzi, niż naprawiał złe <a class="ref" href="#zrodlo-25">[25]</a>. Przegląd Kamoiego i współautorów dochodzi do wniosku, że samokorekta działa przede wszystkim wtedy, gdy model dostaje wiarygodną informację z zewnątrz, albo po dużym dotrenowaniu pod tym kątem <a class="ref" href="#zrodlo-26">[26]</a>. Złota rybka jest właśnie takim zewnętrznym głosem, bo nie dzieli z autorem jego rozumowania.

      **Model faworyzuje swoje teksty.** Panickssery i współautorzy zmierzyli, że GPT-4 rozpoznaje własny tekst w 73,5% przypadków, a skłonność do wyżej oceniania własnych tekstów rośnie liniowo z tą umiejętnością <a class="ref" href="#zrodlo-27">[27]</a>. Nowsza praca z ICML 2026 studzi ten wynik: po kontroli statystycznej istotne pozostało 51% wcześniej zgłoszonych przypadków, choć to one odpowiadają za 89,6% całego efektu <a class="ref" href="#zrodlo-31">[31]</a>. Ważne zastrzeżenie dla EGM: złota rybka to często ten sam model co słoń. W Claude Code recenzenci domyślnie dziedziczą model sesji <a class="ref" href="#zrodlo-19">[19]</a>. Świeży kontekst nie usuwa więc skłonności do własnego stylu. Usuwa wiedzę o tym, co autor miał na myśli.

      **Długa rozmowa kotwiczy założenia.** W badaniu na 15 modelach polecenie rozbite na kilka tur dawało średnio o 39% gorsze wyniki niż podane w jednej wiadomości. Modele przyjmowały założenia na początku i „gubiły się, nie wracając” <a class="ref" href="#zrodlo-3">[3]</a>. Modele mają też skłonność do przytakiwania wcześniejszym tezom rozmówcy <a class="ref" href="#zrodlo-32">[32]</a> i ulegają zakotwiczeniu na pierwszej podanej wartości <a class="ref" href="#zrodlo-33">[33]</a>.

      **Kilku niezależnych recenzentów zamiast jednego.** Debata wielu agentów poprawia fakty i rozumowanie <a class="ref" href="#zrodlo-34">[34]</a>, a Liang i współautorzy opisali „degenerację myśli”: model, który raz nabrał pewności, nie generuje już nowych pomysłów, nawet gdy się myli <a class="ref" href="#zrodlo-35">[35]</a>. To najmocniejszy argument za recenzentem z zewnątrz. Nowsze prace pokazują jednak, że debata często nie wygrywa z prostszymi metodami <a class="ref" href="#zrodlo-29">[29]</a>, a większość zysku daje samo głosowanie niezależnych odpowiedzi <a class="ref" href="#zrodlo-28">[28]</a>. To przemawia za niezależnymi recenzentami, których wyniki zbiera syntezator, a nie za długą dyskusją między nimi. EGM idzie właśnie tą drogą: recenzenci nie rozmawiają ze sobą, a syntezator może puścić dwie niezależne kopie tego samego recenzenta <a class="ref" href="#zrodlo-5">[5]</a>.

      **LLM jako sędzia.** GPT-4 jako sędzia zgadza się z ludźmi w ponad 80% przypadków, tak samo często jak ludzie między sobą, ale ma znane skrzywienia: pozycji, długości odpowiedzi i faworyzowania siebie <a class="ref" href="#zrodlo-20">[20]</a>. EGM omija część tego problemu, bo złota rybka nie wybiera lepszej z dwóch odpowiedzi i nie wystawia punktów. Wskazuje miejsce w dokumencie i opisuje lukę, a to człowiek albo słoń może sprawdzić w tekście.

      **Ludzie.** Klątwę wiedzy opisali Camerer, Loewenstein i Weber w 1989 roku <a class="ref" href="#zrodlo-1">[1]</a>. Fagan raportował w 1976, że formalne inspekcje dały o 23% wyższą produktywność kodowania niż praca bez inspekcji i o 38% mniej błędów na tysiąc linii kodu niż nieformalne przeglądy (walk-through) z udziałem autora <a class="ref" href="#zrodlo-7">[7]</a>. W badaniu recenzji kodu w Google mediana to jeden recenzent, a cała recenzja zamyka się w mniej niż czterech godzinach. Recenzje wprowadzono tam przede wszystkim po to, żeby kod był zrozumiały dla innych <a class="ref" href="#zrodlo-30">[30]</a>. To ten sam cel, który w EGM ma recenzent Comprehension.

      **Czego badania nie mówią.** Żadna z tych prac nie mierzy, ile błędów w planie wdrożenia wyłapuje recenzent bez kontekstu w porównaniu z recenzentem, który zna rozmowę. Nie ma też danych, ile uwag złotych rybek to szum i ile kosztuje ich sprawdzenie. Autorzy EGM piszą to sami w FAQ <a class="ref" href="#zrodlo-16">[16]</a>, a moja ramka z poziomu 2 pokazuje, że fałszywe alarmy się zdarzają. Do tego badania prowadzono głównie na zadaniach z jedną poprawną odpowiedzią, a plan wdrożenia takiej nie ma.

      **Jak to zmierzyć u siebie.** Skoro nie ma benchmarku, można zrobić mały własny, tak jak Fagan liczył błędy na tysiąc linii przed i po inspekcjach <a class="ref" href="#zrodlo-7">[7]</a>:

      1. Weź plan, w którym znasz błędy, bo wyszły przy wdrożeniu. Możesz też celowo wstawić do dobrego planu kilka błędów różnego rodzaju: brakujący krok, sprzeczne wymaganie, niesprawdzalne założenie, nieistniejący plik.
      2. Daj plan do recenzji dwa razy: modelowi w tej samej rozmowie, w której powstał, i przez EGM.
      3. Policz trafienia, fałszywe alarmy, zużyte tokeny i czas, który poświęciłeś na sprawdzenie uwag.
      4. Powtórz to dwa albo trzy razy, bo wyniki modeli nie są powtarzalne <a class="ref" href="#zrodlo-5">[5]</a>.

      Jeśli EGM znajdzie więcej błędów, a sprawdzenie uwag zajmie Ci mniej czasu niż późniejsze poprawki, masz odpowiedź dla swojego zespołu. Jeśli nie, przynajmniej wiesz, przy jakiej skali planów przestaje się opłacać.
footer: |
  <aside class="ramka ramka-oferta">
  <p class="ramka-tytul">Od autora: przegląd planu w Twojej firmie</p>

  Jeśli chcesz, żebym przejrzał plan wdrożenia albo dokument projektowy w Twojej firmie, robię to na diagnozie. Przepuszczam dokument przez recenzję EGM, sprawdzam każde znalezisko i oddaję listę tego, co naprawdę trzeba poprawić, bez szumu. Godzina kosztuje {{oferta:diagnoza-cena}}, a jeśli przejdziemy do projektu, odliczam ją od wyceny. Napisz na [{{oferta:email}}](mailto:{{oferta:email}}) albo przez [formularz na stronie]({{oferta:formularz}}).

  </aside>

  <p style="font-size:0.85em;color:#8d837c">Jak powstał ten tekst: na bazie mojej pracy z EGM przy planach wdrożeń dla RedPulse. Przy researchu, sprawdzaniu źródeł, redakcji i grafikach pomagał mi Claude, czyli AI. Ilustrację na górze wygenerował lokalnie model Z-Image-Turbo. Przykłady i wnioski są moje, a twierdzenia, które nie pochodzą z mojej pracy, mają źródła na liście poniżej.</p>

  ## Źródła

  1. <span id="zrodlo-1"></span>Camerer, Loewenstein, Weber, [„The Curse of Knowledge in Economic Settings: An Experimental Analysis”](https://ideas.repec.org/a/ucp/jpolec/v97y1989i5p1232-54.html), Journal of Political Economy 97(5), 1989, s. 1232–1254.
  2. <span id="zrodlo-2"></span>Google Open Source Blog, [„Introducing the Elephant-Goldfish Model plugin: scaling design-driven AI software development”](https://opensource.googleblog.com/2026/10/introducing-elephant-goldfish-model-plugin.html), 22.10.2026.
  3. <span id="zrodlo-3"></span>Laban, Hayashi, Zhou, Neville, [„LLMs Get Lost In Multi-Turn Conversation”](https://arxiv.org/abs/2505.06120), ICLR 2026.
  4. <span id="zrodlo-4"></span>Anthropic, [„Effective context engineering for AI agents”](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents), 29.09.2025.
  5. <span id="zrodlo-5"></span>EGM, [syntezator](https://github.com/google/elephant-goldfish-model/blob/main/agents/synthesizer.md): deduplikacja, wagi, podwójne instancje, „not run”.
  6. <span id="zrodlo-6"></span>EGM, [README repozytorium google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model): stan na 6.12.2026 (commit e295575, wersja 0.2.0); role słonia, złotych rybek i człowieka, instalacja, „not an officially supported Google product”.
  7. <span id="zrodlo-7"></span>Fagan, [„Design and code inspections to reduce errors in program development”](https://ieeexplore.ieee.org/document/5388086), IBM Systems Journal 15(3), 1976, s. 182–211.
  8. <span id="zrodlo-8"></span>EGM, [dokumentacja, strona główna](https://github.com/google/elephant-goldfish-model/blob/main/docs/index.md): problem, ludzie odpowiadają za wynik, przypis o pamięci złotych rybek.
  9. <span id="zrodlo-9"></span>Dave Rensin, [„Elephants, Goldfish, and the New Golden Age of Software Engineering”](https://medium.com/@drensin/elephants-goldfish-and-the-new-golden-age-of-software-engineering-c33641a48874), Medium.
  10. <span id="zrodlo-10"></span>EGM, [Getting started](https://github.com/google/elephant-goldfish-model/blob/main/docs/getting_started.md): przebieg pracy, raport rozjazdu, „a lot of feedback by design”.
  11. <span id="zrodlo-11"></span>EGM, [skill egm-review](https://github.com/google/elephant-goldfish-model/blob/main/skills/egm-review/SKILL.md): etapy 5–9, wymóg subagentów.
  12. <span id="zrodlo-12"></span>EGM, [skill egm-resolve](https://github.com/google/elephant-goldfish-model/blob/main/skills/egm-resolve/SKILL.md): PROPOSE FIX, CONTEST, ESCALATE, DECLINE.
  13. <span id="zrodlo-13"></span>EGM, [prompty recenzentów](https://github.com/google/elephant-goldfish-model/tree/main/agents): role, test parafrazy, katalog TRIZ.
  14. <span id="zrodlo-14"></span>EGM, [Guide: Overview](https://egm.dev/guide/) i [Drafting and review](https://egm.dev/workflow) na egm.dev: recenzja jako źródło uwag, a nie dowód, proces pod oprogramowanie, `egm-review-loop` dla innych dokumentów.
  15. <span id="zrodlo-15"></span>EGM, [Install](https://egm.dev/install) na egm.dev: komendy dla Claude Code, Codex CLI i Antigravity, instalacja całego pluginu.
  16. <span id="zrodlo-16"></span>EGM, [FAQ](https://github.com/google/elephant-goldfish-model/blob/main/docs/faq.md): koszt w subagentach i tokenach, brak dowodu produktywności.
  17. <span id="zrodlo-17"></span>EGM, [obsługiwane narzędzia](https://github.com/google/elephant-goldfish-model/blob/main/docs/harnesses.md): izolacja i pliki instrukcji, issue #237.
  18. <span id="zrodlo-18"></span>WIPO, [TISC Toolkit, Tool 13: TRIZ](https://www.wipo.int/export/sites/www/tisc/en/docs/tisc-toolkit-triz-description.pdf).
  19. <span id="zrodlo-19"></span>EGM, [Claude Code](https://github.com/google/elephant-goldfish-model/blob/main/docs/claude.md): adaptery recenzentów, `model: inherit`, `omitClaudeMd`.
  20. <span id="zrodlo-20"></span>Zheng i in., [„Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena”](https://arxiv.org/abs/2306.05685), NeurIPS 2023.
  21. <span id="zrodlo-21"></span>Janusz Marcinkowski (Atos), [„The real AI debate: Intelligence vs power”](https://www.atos.ai/en/news-insights/blog/real-ai-debate-intelligence-vs-power), blog Atos, 30.07.2026: role Doer, Critic, Judge, pięć trybów autonomii, contact center.
  22. <span id="zrodlo-22"></span>Janusz Marcinkowski, „Safe Autonomous AI for Contact Centers: architektura Doer–Critic–Judge z zarządzaniem autonomią PROMETHEE II”, artykuł roboczy, 2026 [X: link do opisu silnika SAFE].
  23. <span id="zrodlo-23"></span>andrew.ooo, [„Elephant-Goldfish Model Review: Google's Spec Review Plugin”](https://andrew.ooo/posts/elephant-goldfish-model-review-google-agent-design-review/), 15.11.2026.
  24. <span id="zrodlo-24"></span>Kevin Riedl (Wavect), [„Elephant-Goldfish Model: Google's Design Review”](https://wavect.io/blog/elephant-goldfish-model-design-review/), 2.11.2026, aktualizacja 4.12.2026.
  25. <span id="zrodlo-25"></span>Huang i in., [„Large Language Models Cannot Self-Correct Reasoning Yet”](https://arxiv.org/abs/2310.01798), ICLR 2024.
  26. <span id="zrodlo-26"></span>Kamoi i in., [„When Can LLMs Actually Correct Their Own Mistakes? A Critical Survey of Self-Correction of LLMs”](https://arxiv.org/abs/2406.01297), TACL 2024.
  27. <span id="zrodlo-27"></span>Panickssery, Bowman, Feng, [„LLM Evaluators Recognize and Favor Their Own Generations”](https://arxiv.org/abs/2404.13076), NeurIPS 2024.
  28. <span id="zrodlo-28"></span>Choi, Zhu, Li, [„Debate or Vote: Which Yields Better Decisions in Multi-Agent Large Language Models?”](https://arxiv.org/abs/2508.17536), NeurIPS 2025.
  29. <span id="zrodlo-29"></span>Zhang i in., [„Stop Overvaluing Multi-Agent Debate -- We Must Rethink Evaluation and Embrace Model Heterogeneity”](https://arxiv.org/abs/2502.08788), arXiv 2025.
  30. <span id="zrodlo-30"></span>Sadowski i in., [„Modern Code Review: A Case Study at Google”](https://research.google/pubs/modern-code-review-a-case-study-at-google/), ICSE-SEIP 2018.
  31. <span id="zrodlo-31"></span>Roytburg i in., [„Are LLM Evaluators Really Narcissists? Sanity Checking Self-Preference Evaluations”](https://arxiv.org/abs/2601.22548), ICML 2026.
  32. <span id="zrodlo-32"></span>Sharma i in., [„Towards Understanding Sycophancy in Language Models”](https://arxiv.org/abs/2310.13548), ICLR 2024.
  33. <span id="zrodlo-33"></span>Lou, Sun, [„Anchoring Bias in Large Language Models: An Experimental Study”](https://arxiv.org/abs/2412.06593), arXiv 2024.
  34. <span id="zrodlo-34"></span>Du i in., [„Improving Factuality and Reasoning in Language Models through Multiagent Debate”](https://arxiv.org/abs/2305.14325), ICML 2024.
  35. <span id="zrodlo-35"></span>Liang i in., [„Encouraging Divergent Thinking in Large Language Models through Multi-Agent Debate”](https://arxiv.org/abs/2305.19118), EMNLP 2024.
---
