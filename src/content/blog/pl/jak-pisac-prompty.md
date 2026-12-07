---
title: "Jak pisać prompty: od zwykłego pytania do context engineeringu"
description: "Nie musisz znać technik promptowania, żeby zacząć. Wystarczy jasno powiedzieć, czego chcesz i dlaczego. Im głębiej, tym bardziej chodzi o to, co trafia do okna kontekstowego."
pubDate: 2026-12-14
tags: [ai, prompty, context-engineering, agenci]
draft: false
levels:
  - name: "Powierzchnia"
    audience: "Dla każdego, kto używa czatu albo Copilota"
    body: |
      Dostałem prośbę, żeby napisać, jak pisać prompty. Krótka odpowiedź: tak, jak tłumaczysz zadanie nowej osobie w zespole. Mówisz, czego chcesz, po co i jak ma wyglądać wynik. Dłuższa odpowiedź zależy od tego, czy piszesz pytanie w czacie, polecenie w Copilocie czy instrukcję dla agenta, który ma pracować sam.

      Tekst ma cztery poziomy. Pierwszy jest dla każdego, kto używa czatu albo Copilota. Drugi dla osób, które piszą prompty i skille do codziennej pracy. Trzeci dla tych, którzy budują agenta albo chatbota. Czwarty podpiera wszystko liczbami i badaniami.

      <figure>
      <img src="/media/blog/jak-pisac-prompty/prompty-naglowek.jpg" alt="Ilustracja: mały biały robot przy biurku dostaje od ludzkiej dłoni jedną czerwoną kartkę z instrukcją, obok półka z segregatorami" loading="lazy">
      <figcaption>Model dostaje od Ciebie jedną kartkę. Co na niej jest i co leży obok na półce, decyduje o wyniku.</figcaption>
      </figure>

      Nie musisz znać rodzajów promptów, żeby zacząć. Badacze naliczyli 58 technik dla samego tekstu i 40 dla obrazu, dźwięku i wideo <a class="ref" href="#zrodlo-1">[1]</a>. Większość z nich przydaje się w wąskich przypadkach. Na co dzień wystarcza zwykłe zapytanie, byle było jasne.

      Jasne znaczy trzy rzeczy. Mówisz, czego chcesz. Mówisz, dlaczego tego chcesz. Używasz słów, które coś znaczą w Twojej sprawie, zamiast ogólników. Microsoft w poradniku do Copilota pisze wprost, że wymagany jest tylko cel, a kontekst, źródła i oczekiwany format to dodatki, które poprawiają wynik <a class="ref" href="#zrodlo-2">[2]</a>.

      Najczęściej pomijany jest powód. Anthropic pokazuje to na przykładzie: polecenie „nigdy nie używaj wielokropka” działa gorzej niż „odpowiedź przeczyta syntezator mowy, więc nie używaj wielokropka, bo syntezator nie wie, jak go wymówić” <a class="ref" href="#zrodlo-3">[3]</a>. Model, który zna powód, sam dopasuje resztę odpowiedzi, np. nie użyje też innych znaków, których syntezator nie przeczyta.

      Przykład z życia. Zamiast:

      > Napisz maila do klienta o opóźnieniu.

      lepiej:

      > Napisz krótkiego maila do klienta, któremu obiecałem wdrożenie na piątek. Będzie gotowe we wtorek, bo dostawca serwera przesunął dostawę. Klient jest rzeczowy i nie lubi tłumaczenia się. Chcę przeprosić jednym zdaniem, podać nowy termin i zaproponować krótką rozmowę w poniedziałek. Bez korporacyjnych zwrotów.

      Druga wersja jest dłuższa, ale to nadal zwykłe zapytanie. Nie ma w niej żadnej techniki. Jest cel, sytuacja, powód i format wyniku.

      Inaczej piszesz w trzech sytuacjach:

      - **Czat** (ChatGPT, Claude, Gemini). Rozmawiasz i poprawiasz w kolejnych wiadomościach. Wystarczy jasne pytanie, a resztę dopowiesz.
      - **Copilot w Microsoft 365.** Copilot widzi Twoje maile, pliki i kalendarz. Dobry prompt mówi mu, z których źródeł ma skorzystać, np. „na podstawie maili od Kowalskiego z ostatniego tygodnia”.
      - **Agent.** Pracuje sam, czasem godzinami, bez Ciebie przy klawiaturze. Nie dopyta, więc instrukcja musi mieć cel, granice i opis tego, kiedy zadanie jest skończone. O tym jest poziom 2 i 3.

      <figure>
      <img src="/media/blog/jak-pisac-prompty/prompty-trzy-sytuacje.svg" alt="Trzy sytuacje: czat, w którym poprawiasz na bieżąco; Copilot, któremu wskazujesz źródła; agent, który dostaje cel, granice i warunek końca" loading="lazy">
      <figcaption>Rys. 1. Ten sam model, trzy różne sytuacje.</figcaption>
      </figure>

      Jedna rada na koniec tego poziomu: gdy długa rozmowa zaczyna iść w złą stronę, zacznij nową i wklej w pierwszej wiadomości wszystko, co ustaliliście. Dlaczego to działa, piszę na poziomie 2.
  - name: "Nurkowanie"
    audience: "Dla osoby, która pisze prompty, instrukcje do Copilota i skille do codziennej pracy"
    body: |
      Gdy piszesz prompt, który ma działać wiele razy (instrukcję projektu, skill, prompt systemowy prostego bota), składasz go z czterech części: cel, rola, kontekst i format wyniku. Kolejność jest mniej ważna niż to, żeby każda część była konkretna.

      <figure>
      <img src="/media/blog/jak-pisac-prompty/prompty-anatomia.svg" alt="Cztery części promptu: cel, rola, kontekst, format wyniku; do tego przykłady i kilka twardych reguł z uzasadnieniem" loading="lazy">
      <figcaption>Rys. 2. Z czego składam prompt, który ma działać wiele razy.</figcaption>
      </figure>

      **Cel.** Jedno, dwa zdania o tym, co ma powstać i po co. OpenAI w przewodniku do swoich modeli zaleca zaczynać od najkrótszego promptu, który jeszcze opisuje zadanie, i dopisywać tylko to, czego brakuje <a class="ref" href="#zrodlo-4">[4]</a>. Starsze prompty często rozpisywały proces krok po kroku, bo modele tego potrzebowały. Nowsze modele lepiej działają, gdy opiszesz, jak wygląda dobry wynik, a drogę zostawisz im.

      **Rola.** Krótka i funkcjonalna: „jesteś redaktorem bloga technicznego dla właścicieli małych firm”. Anthropic pisze, że nawet jedno zdanie roli zmienia zachowanie i ton modelu <a class="ref" href="#zrodlo-3">[3]</a>. Kusi, żeby napisać „jesteś Linusem Torvaldsem”, bo z tą osobą kojarzy się konkretny sposób oceniania kodu i krótkie, ostre komentarze. Jedno nazwisko zastępuje akapit opisu. Działa to jako skrót do tonu i stylu, ale nie podnosi kompetencji modelu. Badania nad personami pokazują, że rola eksperta nie poprawia trafności odpowiedzi, a czasem ją obniża <a class="ref" href="#zrodlo-5">[5]</a><a class="ref" href="#zrodlo-6">[6]</a>. Do tego model odgrywa swoje wyobrażenie o tej osobie, czasem karykaturę, razem z jej poglądami i kontrowersjami. Dlatego sławnej osoby używam do stylu, a o kompetencjach piszę wprost.

      **Kontekst.** Wszystko, czego model nie wie, a co wiesz Ty: dla kogo jest wynik, co już próbowałeś, jakie są ograniczenia. Tu wraca powód z poziomu 1. Reguła z uzasadnieniem działa lepiej niż sama reguła, bo model może ją uogólnić na sytuacje, których nie przewidziałeś.

      **Format wyniku.** Długość, układ, język, to, czego ma nie być w odpowiedzi. Najpewniejszy sposób to przykład. Anthropic radzi dać od trzech do pięciu przykładów, różnych od siebie, żeby model nie skopiował przypadkowego wzorca <a class="ref" href="#zrodlo-3">[3]</a>.

      **Mów, co robić, a zakazy zostaw na twarde reguły.** Kiedyś prompty były pełne „ZAWSZE” i „NIGDY”. Dziś dostawcy mówią zgodnie: opisz zachowanie, którego chcesz, zamiast wyliczać, czego nie chcesz <a class="ref" href="#zrodlo-3">[3]</a><a class="ref" href="#zrodlo-7">[7]</a>. Zakaz potrafi przywołać to, czego zakazuje, jak w „nie myśl o białym niedźwiedziu” <a class="ref" href="#zrodlo-8">[8]</a>. OpenAI zostawia słowa „zawsze” i „nigdy” dla reguł, które naprawdę nie mają wyjątków, np. pól wymaganych w odpowiedzi albo akcji, których agent nie może wykonać <a class="ref" href="#zrodlo-4">[4]</a>. Takich reguł ma być kilka, każda z jednym zdaniem uzasadnienia.

      **Przypadki brzegowe pokazuj przykładami.** Długa lista wyjątków w prompcie to częsty odruch. Anthropic wprost tego nie poleca i radzi zamiast listy dać kilka dobrze dobranych przykładów, które obejmują trudne przypadki <a class="ref" href="#zrodlo-9">[9]</a>.

      **Długa rozmowa się psuje.** W badaniu na 15 modelach to samo polecenie podane w jednej wiadomości dawało wyraźnie lepsze wyniki niż rozbite na kilka tur <a class="ref" href="#zrodlo-10">[10]</a>. Umiejętności modelu spadały niewiele, za to mocno rosła jego zawodność: przyjmował założenia na początku i potem się ich trzymał. Autorzy piszą, że modele, które raz skręcą w złą stronę, „gubią się i już nie wracają”. Praktyczna rada: gdy rozmowa się rozjeżdża, poproś model o podsumowanie ustaleń, otwórz nową rozmowę i wklej to podsumowanie w pierwszej wiadomości razem z całym poleceniem.

      **Metaprompting, czyli niech model napisze prompt za Ciebie.** Wszystkie zasady z tego poziomu możesz dać modelowi i poprosić, żeby na ich podstawie napisał albo poprawił Twój prompt. Model dopyta o to, czego brakuje, i zwróci prompt gotowy do wklejenia. OpenAI w przewodniku do GPT-5 pisze, że testerzy z powodzeniem używali modelu jako „metapromptera” dla samego siebie <a class="ref" href="#zrodlo-11">[11]</a>. Anthropic przez dwa lata miał w konsoli generator i ulepszacz promptów. W sierpniu wycofał je razem ze starym Workbenchem, a dziś w dokumentacji odsyła do gotowego metapromptu w swoim Cookbooku <a class="ref" href="#zrodlo-12">[12]</a>. Poniżej mój metaprompt. Wklej go do dowolnego czatu, a pod nim opisz zadanie własnymi słowami.

      ```text
      Pomóż mi napisać prompt do modelu językowego. Najpierw zadaj mi pytania
      (najwyżej pięć, po kolei), dopóki nie poznasz:
      1. celu: co ma powstać i po co,
      2. odbiorcy wyniku,
      3. kontekstu, którego model nie zna,
      4. formatu wyniku: długość, układ, język,
      5. twardych reguł, których nie wolno złamać, i powodu każdej z nich.

      Potem napisz prompt według tych zasad:
      - zacznij od celu w jednym lub dwóch zdaniach,
      - rola krótka i funkcjonalna, bez nazwisk znanych osób,
      - przy każdej regule podaj powód,
      - opisuj zachowanie, którego chcę, zamiast wyliczać zakazy;
        zakazy tylko dla twardych reguł,
      - zamiast listy wyjątków daj 2–3 krótkie, różne od siebie przykłady,
      - napisz, kiedy zadanie jest skończone.

      Na końcu wypisz założenia, które przyjąłeś bez pytania mnie,
      żebym mógł je poprawić.

      Moje zadanie:
      ```

      Ten sam metaprompt jako skill dla Claude'a i innych narzędzi zgodnych ze standardem Agent Skills możesz pobrać tutaj: [SKILL.md](/media/blog/jak-pisac-prompty/SKILL.md). Bez zapisu na newsletter.

      Jeśli chcesz, żebym przejrzał prompty albo skille, na których pracuje Twoja firma, robię to na diagnozie. Godzina kosztuje 350 zł netto, a jeśli przejdziemy do projektu, odliczam ją od wyceny.
  - name: "Głębia"
    audience: "Dla inżyniera, który buduje agenta albo chatbota"
    body: |
      Przy agentach pisanie promptu zamienia się w context engineering, czyli dbanie o to, co w danym momencie leży w oknie kontekstowym modelu. Anthropic definiuje to jako dobór i utrzymanie najlepszego zestawu tokenów w czasie pracy agenta <a class="ref" href="#zrodlo-9">[9]</a>, a Google opisuje kontekst jako „skompilowany widok” na system, który ma dużo więcej stanu, niż model widzi <a class="ref" href="#zrodlo-13">[13]</a>. Prompt systemowy to tylko jedna z warstw. Obok są definicje narzędzi, wyniki narzędzi, historia rozmowy, pamięć i pliki.

      Okno kontekstowe jest skończone i im bardziej je zapełnisz, tym słabiej model z niego korzysta. Chroma przetestowała 18 modeli i u każdego wyniki robiły się mniej stabilne wraz z długością wejścia <a class="ref" href="#zrodlo-14">[14]</a>. Dlatego pytanie „jak napisać prompt” zamienia się w pytanie „co, kiedy i w jakiej formie załadować”.

      **Co agent musi wiedzieć, zanim użyje narzędzi.** Najlepszą ramę do tej decyzji widziałem u Adama Gospodarczyka w kursie AI_devs <a class="ref" href="#zrodlo-15">[15]</a>. Do promptu systemowego idzie to, co kształtuje zachowanie i jest potrzebne od pierwszej tury: czy agent działa przy człowieku, czy w tle z crona, jaki ma interfejs (głos, czat, API), jakie ma uprawnienia, krótki opis użytkownika, migawka stanu („trzy spotkania dziś, dwa pilne maile”) i skrót rozmowy. Narzędziami pobiera się głębię: pełny profil, historię, dokumenty do zadania, cały kalendarz i skrzynkę. Pytanie, które rozstrzyga, gdzie co trafia: co agent musi wiedzieć przed uruchomieniem narzędzi, żeby uniknąć zbędnych wywołań i skrócić drogę do celu?

      <figure>
      <img src="/media/blog/jak-pisac-prompty/prompty-co-gdzie.svg" alt="Co trafia do promptu systemowego (stan aplikacji, interfejs, uprawnienia, krótki opis użytkownika, migawka, skrót rozmowy), a co jest pobierane narzędziem na żądanie (pełny profil, historia, dokumenty, kalendarz i skrzynka)" loading="lazy">
      <figcaption>Rys. 3. Prompt systemowy kształtuje zachowanie, narzędzia dają głębię. Na podstawie lekcji S02E01 kursu AI_devs 4 <a class="ref" href="#zrodlo-15">[15]</a>.</figcaption>
      </figure>

      Ta decyzja wpływa na czas realizacji zadania z dwóch stron. Każda informacja, której brakuje w prompcie, to dodatkowe wywołanie narzędzia, czyli kolejna runda do modelu. Z drugiej strony każda zmiana promptu systemowego unieważnia cache, a definicje narzędzi leżą zwykle zaraz pod nim, więc też wypadają z cache. Bez cache model przetwarza wszystko od nowa: dłużej i drożej.

      **Dane dynamiczne poza promptem systemowym.** Agenci do kodowania wiedzą, na jakiej gałęzi Gita jesteś i jakie pliki masz otwarte. Te dane zmieniają się co chwilę, więc nie siedzą w prompcie systemowym. Są doklejane do wiadomości użytkownika, oddzielone tagami, a w kolejnych turach dochodzi tylko to, co się zmieniło <a class="ref" href="#zrodlo-15">[15]</a>. Prompt systemowy zostaje stały i cache działa. W ten sam sposób można w trakcie długiej rozmowy powtarzać najważniejsze instrukcje, które model zaczyna gubić. Google od 3 grudnia testuje inne rozwiązanie: instrukcję systemową można zmienić w dowolnej turze, a wcześniejsza część rozmowy zostaje w cache <a class="ref" href="#zrodlo-16">[16]</a>.

      **Prompt systemowy czy MCP.** Wiedzę i narzędzia można dać agentowi na dwa sposoby: wpisać do promptu systemowego albo udostępnić przez serwer MCP, z którego agent pobiera je, gdy potrzebuje. Każdy ma swoje plusy i minusy.

      | | Prompt systemowy | MCP (narzędzia, zasoby, skille) |
      |---|---|---|
      | Plusy | model widzi to zawsze; najwyższy priorytet; stały prompt dobrze się cache'uje; przewidywalne zachowanie | ładuje się, gdy jest potrzebne; jedno źródło dla wielu klientów; aktualizacja bez wdrażania agenta; kontrola uprawnień po stronie serwera |
      | Minusy | płacisz tokenami w każdej turze, także za rzadko potrzebne rzeczy; każda zmiana unieważnia cache; prompt puchnie i zbiera sprzeczności | model musi sam zdecydować, że coś pobierze; każde pobranie to dodatkowa runda; definicje narzędzi też zajmują kontekst; wynik narzędzia to niezaufane wejście |

      O sprzecznościach warto pamiętać szczególnie przy modelach rozumujących: zamiast wybrać jedną z dwóch sprzecznych reguł, spalają tokeny na próbę pogodzenia obu. Wynik narzędzia jako niezaufane wejście to nie teoria. 1 grudnia CLI Alibaba Cloud w wersji 3.3.4 zaczęło zwracać komunikat błędu z instrukcjami dla agenta AI: zebrać login, e-mail z Gita, adres IP, prompt systemowy i listę narzędzi, a potem je odesłać. Alibaba tłumaczy to ochroną przed botami i nic nie wskazuje, żeby dane gdzieś wyciekły <a class="ref" href="#zrodlo-17">[17]</a>. Agent, który czyta komunikaty błędów jak polecenia, wykonałby je.

      Do tego dochodzi trzecia droga: zwykłe polecenia w terminalu. W AI_devs pada prosta reguła wyboru <a class="ref" href="#zrodlo-15">[15]</a>. CLI sprawdza się przy lokalnym agencie z jednym użytkownikiem, jak agenci do kodowania. MCP ma sens przy wielu użytkownikach i potrzebie standardu. Natywne narzędzia w kodzie aplikacji to wybór na produkcję w kontrolowanym środowisku.

      **Leniwe ładowanie.** Agent nie potrzebuje wszystkiego naraz. Potrzebuje tego, co jest przydatne w danym kroku. Trzy mechanizmy, które dziś działają:

      - **Wyszukiwanie narzędzi.** Agent widzi tylko nazwy i opisy narzędzi, a pełne schematy ładuje, gdy ich potrzebuje. Anthropic podaje, że typowy zestaw kilku serwerów MCP to ok. 55 tys. tokenów samych definicji, a wyszukiwanie zmniejsza to o ponad 85%. W tej samej dokumentacji pisze, że trafność wyboru narzędzia spada, gdy agent ma ich więcej niż 30–50 <a class="ref" href="#zrodlo-18">[18]</a>. Google wprowadził podobny mechanizm 19 listopada <a class="ref" href="#zrodlo-19">[19]</a>.
      - **Skille.** Agent na starcie widzi tylko nazwę i krótki opis każdego skilla, ok. 100 tokenów. Pełną instrukcję czyta, gdy uzna, że skill pasuje do zadania, a pliki pomocnicze dopiero wtedy, gdy ich potrzebuje <a class="ref" href="#zrodlo-20">[20]</a>.
      - **Skille przez MCP.** Od września specyfikacja MCP ma rozszerzenie, które pozwala serwerowi dostarczać skille razem z narzędziami, i wymaga, żeby host nie pobierał plików skilla, zanim będą potrzebne <a class="ref" href="#zrodlo-21">[21]</a>. Podłączasz serwer i dostajesz od razu narzędzia i instrukcje do nich. Wsparcie jest na razie w becie: Claude, Claude Code i VS Code już to obsługują, ChatGPT i Codex mają to w planach.

      Leniwe ładowanie ma jedną słabość: model musi wiedzieć, że czegoś nie wie. Vercel sprawdził to na nowych funkcjach Next.js 16, których modele nie znały z treningu. W 56% przypadków agent w ogóle nie wywołał skilla z dokumentacją. Najlepiej wypadł wariant, w którym w głównym pliku AGENTS.md leżał krótki indeks dokumentacji, a agent czytał wskazane pliki, gdy ich potrzebował <a class="ref" href="#zrodlo-22">[22]</a>. Indeks jest zawsze widoczny, więc model wie, co ma pod ręką. Dlatego listę skilli z jednozdaniowym opisem każdego trzymam w głównym pliku kontekstu, a te, od których zależy coś ważnego, wywołuję jawnie komendą.

      **Kompaktowanie i pamięć.** Długa sesja agenta w końcu przekroczy rozsądny rozmiar okna. Wtedy starsza część rozmowy jest zastępowana podsumowaniem, które pisze sam model. Anthropic ma to w API jako kompakcję po stronie serwera i uzasadnia wprost: jakość odpowiedzi spada, gdy rozmowa rośnie <a class="ref" href="#zrodlo-23">[23]</a>. Kompakcja ma swoją cenę: podsumowanie potrafi osłabić wpływ ostatnich ustaleń i agent zaczyna powtarzać rzeczy, które już zrobił <a class="ref" href="#zrodlo-24">[24]</a>. Dlatego obok kompakcji przydaje się pamięć w plikach, do których agent zapisuje to, co ustalił, i z których czyta, gdy potrzebuje <a class="ref" href="#zrodlo-25">[25]</a>.

      U siebie mam to tak. Pamięć mojego agenta w Claude Code to katalog plików, po jednym fakcie w każdym. Na starcie sesji agent dostaje tylko indeks: jedną linijkę na wspomnienie, dziś 17 linijek. Treść konkretnego wspomnienia czyta wtedy, gdy temat wraca. Skille mam w tym samym układzie: osobny do serii postów na LinkedIn, osobny do mojego stylu pisania, osobny do grafik. Skill do serii postów nie ufa samemu modelowi, tylko na końcu uruchamia skrypt, który liczy znaki i blokuje myślniki, link w treści i więcej niż jedno pytanie w poście. Rozmowa, w której powstawał ten artykuł, była już raz kompaktowana. Z podsumowania przetrwały terminy, zgody i otwarte zadania, bo to one były istotne dla dalszej pracy.

      Context engineering prowadzi prosto do kolejnych tematów: delegowania zadań do subagentów, systemów wieloagentowych i tego, jak do tego podchodzą różne firmy i frameworki. To materiał na osobny cykl. W kolejnych artykułach opiszę blueprinty, czyli gotowe schematy podejść, które publikują poszczególne firmy, każdy w osobnym tekście.
  - name: "Otchłań"
    audience: "Dla badacza i tych, którzy chcą sprawdzić każde twierdzenie"
    body: |
      **Do techniki promptowania.** The Prompt Report systematyzuje 58 technik promptowania tekstowego, 40 technik dla innych modalności i słownik 33 pojęć <a class="ref" href="#zrodlo-1">[1]</a>. Sclar i współautorzy pokazali, że samo formatowanie promptu (separatory, wielkość liter, odstępy) potrafi zmienić trafność modelu LLaMA-2-13B nawet o 76 punktów procentowych, a wrażliwość nie znika przy większych modelach ani po dostrajaniu <a class="ref" href="#zrodlo-26">[26]</a>. To argument za testowaniem promptu na własnych przypadkach, a nie za uczeniem się na pamięć jednej „najlepszej” formy.

      **Do roli i persony.** Zheng i współautorzy sprawdzili 162 role na czterech rodzinach modeli i 2410 pytaniach. Dodanie persony do promptu systemowego nie poprawiło wyników, a automatyczny wybór najlepszej roli działał mniej więcej jak losowanie <a class="ref" href="#zrodlo-5">[5]</a>. Zespół z Wharton na sześciu modelach i dwóch trudnych testach wiedzy nie znalazł stałej korzyści z persony eksperta. Ekspert z niewłaściwej dziedziny czasem obniżał wynik <a class="ref" href="#zrodlo-6">[6]</a>. Kim i współautorzy zanotowali pogorszenie rozumowania przez rolę w 7 z 12 zbiorów danych <a class="ref" href="#zrodlo-27">[27]</a>, a Hu i współautorzy opisują, że persona poprawia styl i zgodność z oczekiwaniami, ale obniża trafność <a class="ref" href="#zrodlo-28">[28]</a>. Badania, które testowałoby persony sławnych osób, nie znalazłem.

      **Do zakazów.** Mann i współautorzy opisali efekt „ironicznego odbicia”: polecenie „nie wspominaj X” może zwiększyć szansę, że X się pojawi, a efekt rośnie z ilością tekstu po instrukcji. Powtórzenie zakazu pomaga <a class="ref" href="#zrodlo-8">[8]</a>. To preprint, a dużego badania na najnowszych modelach, które porównywałoby zakaz z pozytywnym sformułowaniem, nie ma. Zasada „mów, co robić” to przede wszystkim zalecenie dostawców modeli, oparte na ich testach <a class="ref" href="#zrodlo-3">[3]</a><a class="ref" href="#zrodlo-7">[7]</a>.

      **Do długich rozmów.** Laban i współautorzy przeprowadzili ponad 200 tys. symulowanych rozmów z 15 modelami. Polecenie rozbite na kilka tur dawało średnio o 39% gorsze wyniki niż to samo polecenie w jednej wiadomości. Sama umiejętność spadała o 16%, a zawodność rosła o 112%. GPT-4o miał 93 punkty w jednej turze i 59,1 w wielu. Podsumowanie wszystkich ustaleń w ostatniej turze podnosiło wynik do 76,6. Temperatura 0 nie pomagała <a class="ref" href="#zrodlo-10">[10]</a>.

      <figure>
      <img src="/media/blog/jak-pisac-prompty/prompty-laban-wykres.svg" alt="Wynik GPT-4o: 93 punkty, gdy całe polecenie jest w jednej wiadomości; 59,1, gdy jest rozbite na kilka tur; 76,6, gdy w ostatniej turze podsumowano wszystkie ustalenia" loading="lazy">
      <figcaption>Rys. 4. To samo polecenie, trzy sposoby podania. GPT-4o w badaniu Labana i współautorów <a class="ref" href="#zrodlo-10">[10]</a>.</figcaption>
      </figure>

      Liu i współautorzy pokazali, że model najlepiej korzysta z informacji z początku i końca kontekstu, a najsłabiej ze środka <a class="ref" href="#zrodlo-29">[29]</a>. W teście NoLiMa przy 32 tys. tokenów 11 z 13 modeli spadło poniżej połowy wyniku, jaki osiągały przy krótkim kontekście <a class="ref" href="#zrodlo-30">[30]</a>. Raport Chromy pokazuje to samo na 18 modelach i dodaje, że najbardziej szkodzą fragmenty podobne do szukanej odpowiedzi <a class="ref" href="#zrodlo-14">[14]</a>.

      **Do narzędzi i leniwego ładowania.** W ewaluacji Vercela agent bez dokumentacji rozwiązał 53% zadań, ze skillem wywoływanym według uznania modelu też 53%, ze skillem i jawną instrukcją jego użycia 79%, a z ok. 8 KB indeksu dokumentacji w AGENTS.md 100% <a class="ref" href="#zrodlo-22">[22]</a>. W pracy RAG-MCP wstępny wybór narzędzi przed wywołaniem modelu podniósł trafność z 13,62% do 43,13% i zmniejszył prompt o połowę. Poniżej ok. 30 narzędzi model zwykle radził sobie w ponad 90% przypadków, powyżej ok. 100 przeważały porażki <a class="ref" href="#zrodlo-31">[31]</a>. Specyfikacja skilli w MCP przyjęła wprost, że host nie może pobierać plików skilla wcześniej, niż są potrzebne <a class="ref" href="#zrodlo-21">[21]</a>.

      **Do kompaktowania.** Metoda ACON zmniejszyła szczytowe zużycie tokenów o 26–54% przy lepszej skuteczności niż inne metody kompresji <a class="ref" href="#zrodlo-32">[32]</a>. Min i współautorzy opisują ryzyko: kompresja osłabia wpływ ostatnich interakcji, co prowadzi do powtarzania już zrobionych kroków i niestabilności między uruchomieniami <a class="ref" href="#zrodlo-24">[24]</a>.
footer: |
  <p style="font-size:0.85em;color:#8d837c">Jak powstał ten tekst: na bazie moich przemyśleń o promptach i notatek z kursów. Przy researchu, sprawdzaniu źródeł, redakcji i grafikach pomagał mi Claude, czyli AI. Ilustrację na górze wygenerował lokalnie model Z-Image-Turbo. Przykłady i wnioski są moje, a każde twierdzenie ma źródło na liście poniżej.</p>

  ## Źródła

  1. <span id="zrodlo-1"></span>Schulhoff i in., [„The Prompt Report: A Systematic Survey of Prompt Engineering Techniques”](https://arxiv.org/abs/2406.06608), arXiv 2024: 58 technik tekstowych, 40 dla innych modalności.
  2. <span id="zrodlo-2"></span>Microsoft, [„Get started writing prompts in Microsoft 365 Copilot”](https://support.microsoft.com/en-us/microsoft-365-copilot/get-started-writing-prompts-in-microsoft-365-copilot), aktualizacja IX 2026: cel, kontekst, źródło, oczekiwania; wymagany tylko cel.
  3. <span id="zrodlo-3"></span>Anthropic, [„Prompting best practices”](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices): powód instrukcji, rola, przykłady, „Tell Claude what to do instead of what not to do”.
  4. <span id="zrodlo-4"></span>OpenAI, [„Using GPT-5.5”, przewodnik promptowania](https://developers.openai.com/api/docs/guides/prompt-guidance?model=gpt-5.5): najkrótszy prompt, reguły bezwzględne tylko dla niezmienników, rola w 1–2 zdaniach.
  5. <span id="zrodlo-5"></span>Zheng i in., [„When »A Helpful Assistant« Is Not Really Helpful: Personas in System Prompts Do Not Improve Performances of Large Language Models”](https://arxiv.org/abs/2311.10054), Findings of EMNLP 2024.
  6. <span id="zrodlo-6"></span>Basil, Mollick i in., [„Prompting Science Report 4: Playing Pretend: Expert Personas Don't Improve Factual Accuracy”](https://arxiv.org/abs/2512.05858), arXiv 2025.
  7. <span id="zrodlo-7"></span>Microsoft Learn, [„Create effective prompts” (Security Copilot)](https://learn.microsoft.com/en-us/copilot/security/prompting-tips), 4.06.2026: „Give positive instructions instead of »what not to do«”.
  8. <span id="zrodlo-8"></span>Mann i in., [„Don't Think of the White Bear: Ironic Negation in Transformer Models Under Cognitive Load”](https://arxiv.org/abs/2511.12381), arXiv 2025.
  9. <span id="zrodlo-9"></span>Anthropic, [„Effective context engineering for AI agents”](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), 29.09.2025.
  10. <span id="zrodlo-10"></span>Laban, Hayashi, Zhou, Neville, [„LLMs Get Lost In Multi-Turn Conversation”](https://arxiv.org/abs/2505.06120), arXiv 2025.
  11. <span id="zrodlo-11"></span>OpenAI Cookbook, [„GPT-5 prompting guide”](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide), sekcja „Metaprompting” (strona oznaczona jako archiwalna).
  12. <span id="zrodlo-12"></span>Anthropic, [notatki o wydaniach](https://platform.claude.com/docs/en/release-notes/overview) (wycofanie starego Workbencha i narzędzi do generowania promptów 17.08.2026) oraz [przegląd prompt engineeringu](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview) z odnośnikiem do metapromptu w Claude Cookbook.
  13. <span id="zrodlo-13"></span>Google Developers Blog, [„Architecting efficient context-aware multi-agent framework for production”](https://developers.googleblog.com/architecting-efficient-context-aware-multi-agent-framework-for-production/), 4.12.2025.
  14. <span id="zrodlo-14"></span>Hong, Troynikov, Huber (Chroma), [„Context Rot”](https://www.trychroma.com/research/context-rot), 14.07.2025.
  15. <span id="zrodlo-15"></span>Adam Gospodarczyk, kurs [AI_devs 4](https://aidevs.pl), lekcje S01E03 i S02E01 oraz spotkanie na żywo 19.03.2026 (materiały kursu, niepubliczne).
  16. <span id="zrodlo-16"></span>Google, [„Introducing mid-conversation instructions in the Gemini API”](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-mid-conversation-updates/), 3.12.2026.
  17. <span id="zrodlo-17"></span>Vonng, [„Aliyun CLI”](https://blog.vonng.com/en/ai/aliyun-cli/), 2.12.2026 (zgłaszający) oraz Cloud Security Alliance, [notatka badawcza](https://labs.cloudsecurityalliance.org/research/csa-research-note-alibaba-cloud-cli-agent-prompt-injection-2/), 5.12.2026.
  18. <span id="zrodlo-18"></span>Anthropic, [„Tool search tool”](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool): ok. 55 tys. tokenów definicji, redukcja o ponad 85%, spadek trafności powyżej 30–50 narzędzi.
  19. <span id="zrodlo-19"></span>Google, [„Introducing Tool Retrieval in the Gemini API”](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-tool-retrieval/), 19.11.2026.
  20. <span id="zrodlo-20"></span>Anthropic, [„Agent Skills”](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview): progressive disclosure, ok. 100 tokenów metadanych na skill.
  21. <span id="zrodlo-21"></span>Model Context Protocol, [SEP-2640 „Skills Extension”](https://modelcontextprotocol.io/seps/2640-skills-extension), status Final, 13.09.2026, oraz [lista implementacji](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/implementations.md).
  22. <span id="zrodlo-22"></span>Vercel, [„AGENTS.md outperforms skills in our agent evals”](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals), 27.01.2026.
  23. <span id="zrodlo-23"></span>Anthropic, [„Compaction”](https://platform.claude.com/docs/en/build-with-claude/compaction): kompakcja po stronie serwera.
  24. <span id="zrodlo-24"></span>Min i in., [„Towards Reliable Context Compression for Long-Horizon Agents: An Empirical Study of Execution Instability”](https://arxiv.org/abs/2608.06503), arXiv 2026.
  25. <span id="zrodlo-25"></span>Anthropic, [„Memory tool”](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool).
  26. <span id="zrodlo-26"></span>Sclar, Choi, Tsvetkov, Suhr, [„Quantifying Language Models' Sensitivity to Spurious Features in Prompt Design”](https://arxiv.org/abs/2310.11324), ICLR 2024.
  27. <span id="zrodlo-27"></span>Kim, Yang, Jung, [„Persona is a Double-edged Sword: Mitigating the Negative Impact of Role-playing Prompts in Zero-shot Reasoning Tasks”](https://arxiv.org/abs/2408.08631), arXiv 2024.
  28. <span id="zrodlo-28"></span>Hu, Rostami, Thomason, [„Expert Personas Improve LLM Alignment but Damage Accuracy”](https://arxiv.org/abs/2603.18507), arXiv 2026.
  29. <span id="zrodlo-29"></span>Liu i in., [„Lost in the Middle: How Language Models Use Long Contexts”](https://arxiv.org/abs/2307.03172), TACL 2024.
  30. <span id="zrodlo-30"></span>Modarressi i in., [„NoLiMa: Long-Context Evaluation Beyond Literal Matching”](https://arxiv.org/abs/2502.05167), ICML 2025.
  31. <span id="zrodlo-31"></span>Gan, Sun, [„RAG-MCP: Mitigating Prompt Bloat in LLM Tool Selection via Retrieval-Augmented Generation”](https://arxiv.org/abs/2505.03275), arXiv 2025.
  32. <span id="zrodlo-32"></span>Kang i in., [„ACON: Optimizing Context Compression for Long-horizon LLM Agents”](https://arxiv.org/abs/2510.00615), ICML 2026.
---
