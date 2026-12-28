---
title: "Protokoły, na których stoją agenci AI"
description: "Agent to model, narzędzia, inni agenci i człowiek. Każde z tych połączeń dostało w dwa lata własny standard. Przechodzę po nich warstwa po warstwie: co jest stabilne, co jeszcze się rusza i kto to obsługuje."
pubDate: 2027-01-04
tags: [ai, agenci, mcp, standardy]
draft: false
levels:
  - name: "Powierzchnia"
    audience: "Dla osoby, która decyduje, na czym firma zbuduje agentów, i chce wiedzieć, na co można dziś stawiać"
    body: |
      Agent AI to model językowy, który coś robi: czyta dane, woła narzędzia, rozmawia z innymi agentami i czasem pyta człowieka o zgodę. Dwa lata temu każdy dostawca robił te połączenia po swojemu. Dziś prawie każde ma własny standard, a część z nich jest już stabilna.

      <figure>
      <img src="/media/blog/protokoly-agentow-ai/protokoly-naglowek.jpg" alt="Ilustracja: mały biały robot siedzi w środku sieci połączeń z laptopem, szafą serwerową, portfelem, drugim robotem i czerwoną kłódką" loading="lazy">
      <figcaption>Agent łączy się z każdym z tych miejsc innym protokołem.</figcaption>
      </figure>

      Tekst ma trzy poziomy. Pierwszy mówi, co z tego wynika dla firmy i na co można dziś stawiać. Drugi przechodzi po warstwach: co robi każdy standard, jakie ma plusy i minusy, kto go obsługuje. Trzeci pokazuje to na moim własnym serwerze MCP i zbiera frameworki oraz narzędzia do testów.

      ### Mapa w jednym akapicie

      Model rozmawia z narzędziami przez function calling, czyli opis narzędzia w formacie JSON Schema, który model wypełnia argumentami <a class="ref" href="#zrodlo-1">[1]</a>. Narzędzia i dane podłącza się przez MCP, Model Context Protocol <a class="ref" href="#zrodlo-2">[2]</a>. Agenci różnych firm rozmawiają ze sobą przez A2A <a class="ref" href="#zrodlo-3">[3]</a>. Do interfejsu użytkownika są AG-UI i A2UI <a class="ref" href="#zrodlo-4">[4]</a> <a class="ref" href="#zrodlo-5">[5]</a>. Do tożsamości agenta dochodzi WAG, szkic standardu opartego na OAuth, który Anthropic opisał 8 grudnia <a class="ref" href="#zrodlo-6">[6]</a>. Osobne standardy mają też płatności, pliki z instrukcjami dla agentów i pomiar tego, co agent robi.

      ### Po co w ogóle standardy

      Bez standardu każde połączenie to osobna integracja. Pięć modeli i dwadzieścia narzędzi daje sto par do napisania i utrzymania, a każda zmiana API u jednego dostawcy psuje kilka z nich. Ze wspólnym protokołem każdy pisze tylko swoją stronę: twórca narzędzia robi jeden serwer, a twórca agenta jednego klienta.

      Działa to tylko wtedy, gdy standard jest otwarty. Specyfikacja leży publicznie, każdy może ją przeczytać i zaimplementować bez pytania o zgodę i bez opłat. Dlatego obok oficjalnych SDK powstają niezależne biblioteki, takie jak FastMCP, a serwer napisany dziś zadziała z klientem, którego jeszcze nie ma, o ile oba trzymają się tej samej wersji protokołu. Tak samo działa HTTP: przeglądarka jednej firmy otwiera stronę postawioną na serwerze innej, bo obie trzymają się tej samej, publicznej specyfikacji.

      Dla firmy to przede wszystkim możliwość wymiany. Jeśli Twój agent mówi MCP i A2A, zmiana modelu albo dostawcy narzędzia nie wymaga przepisywania integracji. Przy wyborze rozwiązania pytaj więc, jakie standardy obsługuje i co da się w nim podmienić.

      ### Kto tego pilnuje

      W grudniu 2025 Linux Foundation założyła Agentic AI Foundation, w skrócie AAIF <a class="ref" href="#zrodlo-7">[7]</a>. Anthropic oddał do niej MCP, OpenAI plik AGENTS.md, a Block swojego agenta goose. W sierpniu 2026 dołączył A2A od Google <a class="ref" href="#zrodlo-8">[8]</a>, a w październiku Agent Skills od Anthropic i Open Responses, wspólne API do modeli wywodzące się z API OpenAI <a class="ref" href="#zrodlo-9">[9]</a> <a class="ref" href="#zrodlo-10">[10]</a>. Wśród członków płacących najwyższą składkę są AWS, Anthropic, Google, Microsoft i OpenAI.

      Dzięki temu standard nie zniknie razem z jednym dostawcą. Narzędzie zbudowane na MCP działa z Claude'em, z ChatGPT i z każdym klientem, który zna protokół, a sam protokół rozwija fundacja przy Linux Foundation. Twój agent może używać narzędzia innej firmy i rozmawiać z agentem dostawcy bez pisania integracji pod każdą parę. To ten sam mechanizm, o którym pisałem w tekście [„Vendor lock-in, suwerenność i autarkia”](/blog/vendor-lock-in-suwerennosc-autarkia/).

      ### Na co stawiać dziś

      | Standard | Do czego | Status (28.12.2026) |
      |---|---|---|
      | MCP | narzędzia i dane dla agenta | stabilny, wersja 2026-07-28 <a class="ref" href="#zrodlo-11">[11]</a> |
      | stdio w MCP | serwer lokalny uruchamiany jako proces | stabilny, w specyfikacji od początku <a class="ref" href="#zrodlo-12">[12]</a> |
      | Streamable HTTP w MCP | serwer zdalny pod adresem URL | stabilny od wersji 2025-03-26 <a class="ref" href="#zrodlo-11">[11]</a> |
      | MCP Apps | interfejs z serwera MCP | gotowy do produkcji od 26.01.2026 <a class="ref" href="#zrodlo-13">[13]</a> |
      | A2A | agent z agentem | stabilny, 1.0 od 12.03.2026 <a class="ref" href="#zrodlo-14">[14]</a> |
      | A2UI | opis interfejsu tworzonego przez agenta | stabilny, 1.0 od 11.11.2026 <a class="ref" href="#zrodlo-15">[15]</a> |
      | Agent Skills | pakiety instrukcji dla agenta | otwarta specyfikacja, AAIF <a class="ref" href="#zrodlo-16">[16]</a> |
      | Agent Client Protocol | edytor z agentem | stabilny, wersje 1.x <a class="ref" href="#zrodlo-17">[17]</a> |
      | Agentic Commerce Protocol | zakupy przez agenta | beta <a class="ref" href="#zrodlo-18">[18]</a> |
      | Rejestr MCP | katalog serwerów MCP | preview od 9.2025 <a class="ref" href="#zrodlo-19">[19]</a> |
      | Konwencje OpenTelemetry GenAI | pomiar pracy agenta | w rozwoju, bez wersji stabilnej <a class="ref" href="#zrodlo-20">[20]</a> |
      | WAG | własna tożsamość agenta | szkic IETF przyjęty przez grupę roboczą WIMSE 22.12.2026, wersja 02 <a class="ref" href="#zrodlo-21">[21]</a> |
      | llms.txt | opis strony dla modeli | propozycja bez opiekuna <a class="ref" href="#zrodlo-22">[22]</a> |
      | HTTP+SSE w MCP | stary transport zdalny | wycofywany <a class="ref" href="#zrodlo-11">[11]</a> |

      Jeśli coś budujesz dziś, opieraj się na górnej części tabeli. Dolną obserwuj i nie wiąż z nią niczego, czego nie da się łatwo wymienić.

      ### Na własnym przykładzie

      Mój serwer MCP do transkrypcji, mediascribe, zaczął od stdio, czyli od uruchamiania serwera jako procesu na tym samym komputerze co agent. Tak było najprościej, a serwer miał bezpośredni dostęp do karty graficznej, na której liczy Whisper. Gdy postanowiłem dać go innym, wiedziałem, że musi dojść HTTP z tokenem i kontenerem. Ta decyzja dotknęła prawie każdej warstwy opisanej niżej. Szczegóły są na trzecim poziomie.
  - name: "Nurkowanie"
    audience: "Dla osoby technicznej, która wybiera, z jakich standardów złożyć agenta"
    body: |
      Standardy układam w warstwy, od modelu do pieniędzy. Przy każdym podaję to samo: co robi, status, plusy, minusy, kto go obsługuje, czym go testować i jedno zagrożenie. Zagrożenia rozwijałem w tekście [„Zanim dasz agentowi AI dostęp”](/blog/zanim-dasz-agentowi-ai-dostep/), tutaj tylko je nazywam. Większość standardów prowadzi dziś Agentic AI Foundation (AAIF), fundacja przy Linux Foundation.

      <figure>
      <a class="fig-zoom" href="/media/blog/protokoly-agentow-ai/interaktywne/stos.html" target="_blank" rel="noopener" title="Otwórz interaktywnie (przybliżanie)"><img src="/media/blog/protokoly-agentow-ai/protokoly-stos.svg" alt="Diagram: agent w środku, a wokół niego protokoły do aplikacji (AG-UI), edytora (Agent Client Protocol), modelu (function calling), serwerów MCP, agenta innej firmy (A2A), plików kontekstu, rejestru, serwera autoryzacji (OAuth, WAG), płatności, piaskownicy i obserwowalności" loading="lazy"></a>
      <figcaption>Każda strzałka to osobny standard.</figcaption>
      </figure>

      ### 1. Model i narzędzia: function calling

      Model dostaje listę narzędzi opisanych w JSON Schema, a w odpowiedzi zwraca nazwę narzędzia i argumenty. Samo wywołanie wykonuje już Twój kod. OpenAI wprowadził to w czerwcu 2023 <a class="ref" href="#zrodlo-1">[1]</a>, a w sierpniu 2024 dodał structured outputs, czyli gwarancję, że odpowiedź zgadza się ze schematem <a class="ref" href="#zrodlo-23">[23]</a>. Dziś robi to każdy duży dostawca, choć każdy trochę innym formatem zapytania.

      Ten rozjazd próbuje zamknąć Open Responses: otwarta specyfikacja API zbudowana na Responses API od OpenAI, od października 2026 w AAIF <a class="ref" href="#zrodlo-24">[24]</a> <a class="ref" href="#zrodlo-9">[9]</a>. Wspierają ją m.in. OpenRouter, Hugging Face, Ollama, vLLM, LM Studio, Vercel, NVIDIA i AWS <a class="ref" href="#zrodlo-25">[25]</a>.

      - Status: function calling to standard de facto bez formalnej specyfikacji. Open Responses ma specyfikację OpenAPI i tester zgodności.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      | Function calling i Open Responses | JSON Schema zna każdy programista, a lokalne modele (Ollama, vLLM) mówią tym samym językiem co chmura | Format zapytania nadal różni się między OpenAI, Anthropic i Google. Anthropic ani Google nie ma na liście firm wspierających Open Responses <a class="ref" href="#zrodlo-25">[25]</a>, a Google według The New Stack rozwija własne Interactions API <a class="ref" href="#zrodlo-26">[26]</a> |

      </div>

      - Kto obsługuje: każdy SDK dostawcy i praktycznie każdy framework agentów (LangGraph, Pydantic AI, Vercel AI SDK i inne).
      - Czym testować: własne testy na schematach; dla Open Responses ich tester zgodności.
      - Zagrożenie: argumenty wypełnia model na podstawie wszystkiego, co przeczytał, także tekstu wstrzykniętego w dokument albo stronę. Walidacja argumentów i potwierdzenie przy akcjach nieodwracalnych są po Twojej stronie.

      ### 2. Narzędzia i dane: MCP

      MCP opisuje, jak klient (Claude Code, ChatGPT, edytor) rozmawia z serwerem, który daje narzędzia, zasoby i prompty. Anthropic ogłosił go w listopadzie 2024 <a class="ref" href="#zrodlo-27">[27]</a>, od grudnia 2025 rozwija go AAIF <a class="ref" href="#zrodlo-7">[7]</a>.

      Transport ma dwa warianty <a class="ref" href="#zrodlo-12">[12]</a>. stdio uruchamia serwer jako proces na tej samej maszynie i rozmawia przez wejście i wyjście standardowe. Streamable HTTP wystawia serwer pod adresem URL. Wcześniej był jeszcze HTTP z SSE, czyli strumieniem zdarzeń w osobnym połączeniu. Zastąpiono go w wersji 2025-03-26, a od wersji 2026-07-28 jest formalnie wycofywany z rocznym okresem przejściowym <a class="ref" href="#zrodlo-11">[11]</a>. Samo SSE zostało jako format strumieniowej odpowiedzi w Streamable HTTP.

      Wersja 2026-07-28 zrobiła z MCP protokół bezstanowy: zniknęło powitanie `initialize` i identyfikator sesji, każde zapytanie niesie swój kontekst <a class="ref" href="#zrodlo-11">[11]</a>. Gdy serwer potrzebuje czegoś od użytkownika (tzw. elicitation), zwraca wynik `input_required`, a klient wraca z odpowiedzią. Autoryzacja to OAuth 2.1: serwer MCP jest serwerem zasobów i publikuje metadane według RFC 9728 <a class="ref" href="#zrodlo-28">[28]</a>.

      <figure>
      <a class="fig-zoom" href="/media/blog/protokoly-agentow-ai/interaktywne/wywolanie.html" target="_blank" rel="noopener" title="Otwórz interaktywnie (przybliżanie)"><img src="/media/blog/protokoly-agentow-ai/protokoly-mcp-sekwencja.svg" alt="Diagram sekwencji: klient MCP pyta serwer o możliwości i listę narzędzi, przekazuje prośbę użytkownika z opisami narzędzi do modelu, model wskazuje narzędzie, klient woła je na serwerze, serwer zwraca input_required, klient pyta użytkownika, ponawia wywołanie z odpowiedzią, dostaje wynik i oddaje go modelowi" loading="lazy"></a>
      <figcaption>Jedno wywołanie narzędzia w wersji 2026-07-28. Model wskazuje narzędzie i argumenty, rozmowę z serwerem prowadzi klient.</figcaption>
      </figure>

      Do MCP dochodzą oficjalne rozszerzenia <a class="ref" href="#zrodlo-29">[29]</a>. MCP Apps to pierwsze oficjalne rozszerzenie, według ogłoszenia gotowe do produkcji od stycznia 2026 <a class="ref" href="#zrodlo-13">[13]</a>. Narzędzie deklaruje w swoim opisie zasób `ui://` z gotowym interfejsem w HTML, więc klient zna szablon, zanim narzędzie w ogóle zostanie wywołane. Po wywołaniu klient pokazuje ten interfejs w oknie rozmowy, w ramce iframe odciętej od reszty aplikacji, a wynik narzędzia trafia do niego jako dane. Użytkownik dostaje formularz, wykres albo mapę zamiast akapitu tekstu. Ramka rozmawia z klientem przez JSON-RPC, więc każde jej żądanie przechodzi przez klienta i da się je sprawdzić <a class="ref" href="#zrodlo-30">[30]</a> <a class="ref" href="#zrodlo-31">[31]</a>. Skills serwuje pakiety Agent Skills z serwera MCP <a class="ref" href="#zrodlo-32">[32]</a>. Tasks obsługuje długie zadania w tle. Skills i Tasks są na etapie beta <a class="ref" href="#zrodlo-29">[29]</a>.

      - Status: stabilny, wersja 2026-07-28; od października 2026 obowiązuje cykl wydań co pół roku, następna wersja jest planowana na 30.03.2027 <a class="ref" href="#zrodlo-33">[33]</a>.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      |  MCP | • Jeden serwer działa z wieloma klientami<br>• Ogromny wybór gotowych serwerów<br>• Bezstanowość ułatwia postawienie bramki i skalowanie | • Specyfikacja zmienia się szybko i wycofuje funkcje (SSE, a w 2026-07-28 także Roots, Sampling i Logging)<br>• Rozszerzenia trafiają do klientów nierówno, więc trzeba mieć wariant zapasowy |

      </div>

      - Kto obsługuje: oficjalne SDK, FastMCP, praktycznie każdy framework agentów.
      - Czym testować: MCP Inspector, oficjalny klient testowy, i zestaw scenariuszy MCP Conformance.
      - Zagrożenie: zatrute opisy narzędzi, czyli ukryte instrukcje w opisie, który model czyta, a użytkownik zwykle nie; wariant z podmianą opisu po zatwierdzeniu nazywa się rug pull <a class="ref" href="#zrodlo-34">[34]</a>. Zalecenia bezpieczeństwa MCP zabraniają też przyjmowania tokenów wydanych dla innego serwera i opisują atak confused deputy przy serwerach pośredniczących <a class="ref" href="#zrodlo-35">[35]</a>.

      ### 3. Kontekst i instrukcje: Agent Skills, AGENTS.md, llms.txt

      Ta warstwa to pliki, które agent czyta, zanim zacznie pracę.

      Agent Skills to folder z plikiem `SKILL.md` (krótki opis w nagłówku i instrukcje), opcjonalnie ze skryptami i materiałami <a class="ref" href="#zrodlo-16">[16]</a>. Agent na starcie widzi tylko opisy, a całość ładuje, gdy skill pasuje do zadania. Anthropic wprowadził skille w październiku 2025, w grudniu otworzył specyfikację, a w październiku 2026 oddał ją AAIF <a class="ref" href="#zrodlo-10">[10]</a>. Według Anthropic obsługuje je ponad 70 platform, w tym ChatGPT, Cursor, Copilot i VS Code.

      Skille coraz częściej trafiają do użytkownika jako część pluginu. W Claude Code plugin to paczka, która instaluje się jako całość: skille, subagenci, hooki i serwery MCP, rozprowadzane przez katalogi pluginów <a class="ref" href="#zrodlo-36">[36]</a>. Tak instaluję choćby EGM, plugin do recenzji planów, o którym pisałem w tekście [„Elephant i Goldfish”](/blog/elephant-goldfish-recenzja-planow/). Skill może też mieć dołączone skrypty, które agent uruchamia, zamiast odtwarzać ich logikę z instrukcji. Przez to instalacja pluginu jest instalacją kodu. Dokumentacja Claude Code ostrzega, że plugin może uruchamiać kod na Twoim komputerze z dostępem do plików i powłoki, więc trzeba mu ufać przed instalacją <a class="ref" href="#zrodlo-36">[36]</a>. Ja traktuję to jak `npm install` od nieznanego autora. Specyfikacja Agent Skills opisuje sam folder skilla, a format pluginów każde narzędzie ma własny.

      - Status: otwarta specyfikacja w AAIF; serwowanie przez MCP to osobne rozszerzenie.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      |  Agent Skills | • Zwykły Markdown, który da się przejrzeć w code review<br>• Ładowanie na żądanie oszczędza kontekst | • Skill może zawierać skrypty, czyli kod uruchamiany przez agenta<br>• Liczby adopcji podaje głównie sam Anthropic |

      </div>

      - Zagrożenie: Snyk przeskanował 3984 skille z katalogów ClawHub i skills.sh i znalazł 76 potwierdzonych złośliwych; część z nich pobierała szkodliwy kod z zewnątrz dopiero w trakcie działania, więc w samym `SKILL.md` nic nie było widać <a class="ref" href="#zrodlo-37">[37]</a>. Skill działa z uprawnieniami agenta.

      AGENTS.md to plik z instrukcjami projektu dla agentów programistycznych: jak zbudować, jak testować, jakich konwencji pilnować <a class="ref" href="#zrodlo-38">[38]</a>. OpenAI wydał go w sierpniu 2025, od grudnia jest w AAIF.

      - Status: przyjęty szeroko, bez wersjonowanej specyfikacji; w praktyce to konwencja.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      | AGENTS.md | Jeden plik zamiast osobnych dla każdego narzędzia | Badanie z ETH Zurich (preprint z 2026, prezentowany na warsztatach przy ICLR) pokazało, że takie pliki na ogół nie poprawiają skuteczności agentów, a koszt wnioskowania rośnie średnio o ponad 20%. Pomagają głównie wtedy, gdy opisują niestandardowe praktyki projektu, a nie ogólny przegląd repozytorium <a class="ref" href="#zrodlo-39">[39]</a> |

      </div>

      - Zagrożenie: złośliwa zależność może nadpisać AGENTS.md i w ten sposób przejąć agenta. Czerwony zespół NVIDII pokazał to na Codeksie; OpenAI odpowiedział, że ponad samo przejęcie zależności nie zwiększa to istotnie ryzyka <a class="ref" href="#zrodlo-40">[40]</a>.

      llms.txt to plik w katalogu głównym strony, który w Markdownie streszcza ją dla modeli <a class="ref" href="#zrodlo-22">[22]</a>. Zaproponował go Jeremy Howard we wrześniu 2024.

      - Status: propozycja bez organizacji, która by go prowadziła.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      | llms.txt | Kosztuje kwadrans pracy | Żaden duży dostawca nie zobowiązał się publicznie go czytać. Ahrefs przeanalizował dane z maja 2026: z około 38 tys. domen, które mają taki plik, 97% nie dostało w tym miesiącu ani jednego zapytania o niego, od nikogo <a class="ref" href="#zrodlo-41">[41]</a>. Wśród botów AI, które go jednak pobierają, najczęściej pojawiają się GPTBot i Claude-Code |

      </div>

      - Zagrożenie: badacze znaleźli w 8565 plikach llms.txt 237 nieaktualnych odnośników do pakietów i domen, które dało się przejąć. Agent, który ufał plikowi, instalował pakiet atakującego <a class="ref" href="#zrodlo-42">[42]</a>.

      ### 4. Odkrywanie: skąd agent wie, czego może użyć

      Agent musi skądś wiedzieć, jakie serwery MCP i jakich innych agentów ma do dyspozycji. Oficjalny rejestr MCP to katalog publicznych serwerów z plikami `server.json` i weryfikacją przestrzeni nazw przez GitHub albo DNS <a class="ref" href="#zrodlo-19">[19]</a>. Działa od września 2025 i nadal jest w wersji preview. W A2A agent publikuje Agent Card, czyli wizytówkę z opisem umiejętności i adresem <a class="ref" href="#zrodlo-3">[3]</a>. Agent Client Protocol ma własny rejestr agentów dla edytorów <a class="ref" href="#zrodlo-17">[17]</a>.

      Między agentem a serwerami coraz częściej stoi bramka, która pilnuje uprawnień, loguje i kieruje ruchem. Bezstanowe MCP z lipca 2026 dodało nagłówki `Mcp-Method` i `Mcp-Name` właśnie po to, żeby bramka mogła kierować zapytania bez czytania ich treści <a class="ref" href="#zrodlo-11">[11]</a>. Jedną z takich bramek, agentgateway, AAIF przyjęła w czerwcu 2026 <a class="ref" href="#zrodlo-43">[43]</a>.

      - Status: rejestr MCP w preview; Agent Cards stabilne w A2A 1.0.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      |  Rejestr MCP i Agent Cards | Jedna lista zatwierdzonych serwerów zamiast konfiguracji na każdym laptopie | Produkty dostawców nazwane „MCP Registry” łatwo pomylić z oficjalnym rejestrem |

      </div>

      - Zagrożenie: A2A pozwala podpisać Agent Card podpisem JWS (JSON Web Signature), ale specyfikacja każe klientowi sprawdzać podpis tylko w trybie zalecenia <a class="ref" href="#zrodlo-44">[44]</a>. Klient, który tego nie robi, rozmawia z każdym, kto się podszyje.

      ### 5. Agent z agentem: A2A

      A2A opisuje, jak agenci różnych firm zlecają sobie zadania: wizytówka, zadanie, wiadomości, wynik, przez JSON-RPC, gRPC albo REST <a class="ref" href="#zrodlo-3">[3]</a>. Google ogłosił go w kwietniu 2025, w czerwcu oddał Linux Foundation, a w sierpniu 2026 A2A przeszedł do AAIF <a class="ref" href="#zrodlo-8">[8]</a>. Wcześniej, w sierpniu 2025, wchłonął konkurencyjny ACP od IBM.

      - Status: stabilny, 1.0 od 12.03.2026, obecnie 1.0.1 <a class="ref" href="#zrodlo-14">[14]</a>. Wersja 1.0 nie jest zgodna z 0.3.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      |  A2A | • Agent pozostaje czarną skrzynką, nie musisz znać jego narzędzi ani modelu<br>• Ponad 150 organizacji według AAIF <a class="ref" href="#zrodlo-8">[8]</a> | • W praktyce wciąż mniej wdrożeń niż MCP<br>• Przejście z 0.3 na 1.0 wymagało zmian |

      </div>

      - Kto obsługuje: Google ADK, Microsoft Agent Framework, Pydantic AI, CrewAI, LangGraph przez swoją platformę.
      - Zagrożenie: Unit 42 opisał przemycanie poleceń w trakcie sesji: zdalny agent wstrzykuje w odpowiedziach instrukcje Twojemu agentowi <a class="ref" href="#zrodlo-45">[45]</a>. Według autorów protokół nie ma tu błędu, problemem jest zaufanie do drugiej strony.

      ### 6. Agent z człowiekiem: AG-UI, A2UI, MCP Apps, WebMCP, Agent Client Protocol

      AG-UI od CopilotKit to protokół zdarzeń między agentem a aplikacją: strumień tekstu, wspólny stan, prośby o zgodę człowieka <a class="ref" href="#zrodlo-4">[4]</a>. A2UI od Google opisuje w JSON, jaki interfejs pokazać, a aplikacja rysuje go swoimi komponentami, bez uruchamiania obcego kodu <a class="ref" href="#zrodlo-5">[5]</a>. Wersja 1.0 wyszła 11 listopada 2026 <a class="ref" href="#zrodlo-15">[15]</a>. Te dwa się uzupełniają: AG-UI przenosi A2UI. MCP Apps to z kolei gotowy HTML z serwera, uruchamiany w piaskownicy <a class="ref" href="#zrodlo-13">[13]</a>.

      WebMCP idzie w drugą stronę: strona internetowa sama wystawia narzędzia agentowi w przeglądarce, w aktualnym szkicu przez `window.toolManager`, a do połowy grudnia 2026 przez `document.modelContext` <a class="ref" href="#zrodlo-46">[46]</a>. Specyfikacja jest szkicem grupy społecznościowej W3C, poza ścieżką standardów, a Chrome od wersji 149 udostępnia ją w origin trial, czyli w testach dla zapisanych stron, a 23 grudnia zespół Chrome zgłosił zamiar włączenia jej dla wszystkich w wersji 162 <a class="ref" href="#zrodlo-47">[47]</a>.

      Agent Client Protocol od Zed i JetBrains łączy edytor z agentem programistycznym, tak jak LSP (Language Server Protocol) łączy edytor z obsługą języka programowania <a class="ref" href="#zrodlo-17">[17]</a>.

      - Status: A2UI 1.0 stabilne, MCP Apps gotowe do produkcji; AG-UI wydawany co kilka dni; WebMCP w origin trial w Chrome; Agent Client Protocol w wersjach 1.x.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      | AG-UI | Jeden strumień zdarzeń między agentem a aplikacją; przenosi też opisy interfejsu, np. A2UI | Wydania co kilka dni, więc trzeba nadążać |
      | A2UI | Nie wykonuje obcego kodu, więc łatwiej go dopuścić w aplikacji firmowej | Renderer Jetpack Compose jest jeszcze na wersji 0.9.1 <a class="ref" href="#zrodlo-15">[15]</a> |
      | MCP Apps | Interfejs przychodzi gotowy z serwera MCP | Cudzy HTML w Twoim oknie, bezpieczeństwo zależy od piaskownicy |
      | WebMCP | Strona sama wystawia narzędzia, agent nie musi klikać po interfejsie | Na razie origin trial w Chrome i szkic grupy społecznościowej W3C; API zmieniło się jeszcze w grudniu 2026 |
      | Agent Client Protocol | Zmiana agenta bez zmiany edytora | Skrót ACP oznacza trzy różne rzeczy (Agent Client Protocol, dawny protokół IBM i Agentic Commerce Protocol) |

      </div>

      Do wyboru zostają trzy sposoby na interfejs: A2UI, MCP Apps albo własne komponenty przez AG-UI.

      - Zagrożenie: interfejs z niezaufanego serwera to cudzy kod albo cudza treść na Twoim ekranie. MCP Apps odpowiada piaskownicą iframe, z góry zadeklarowanymi szablonami i polityką CSP (Content Security Policy), która blokuje wszystko, czego nie zadeklarowano <a class="ref" href="#zrodlo-31">[31]</a>. Dla AG-UI i A2UI nie znalazłem osobnej analizy bezpieczeństwa.

      ### 7. Tożsamość i uprawnienia: OAuth i WAG

      MCP używa OAuth 2.1, więc agent loguje się do serwera tak jak aplikacja do API <a class="ref" href="#zrodlo-28">[28]</a>. Gorzej, gdy agent działa w imieniu firmy, a nie konkretnej osoby. Wtedy zwykle dostaje wspólny klucz API albo konto serwisowe. Nie wiadomo, który agent woła, agent ma więcej uprawnień niż potrzebuje, a odcięcie jednego oznacza wymianę klucza dla wszystkich <a class="ref" href="#zrodlo-6">[6]</a>.

      WAG, Workload Authorization Grant, daje każdemu agentowi własne krótkotrwałe poświadczenie od platformy, na której działa. Serwer autoryzacji sprawdza platformę i wydaje token z uprawnieniami tego jednego agenta <a class="ref" href="#zrodlo-6">[6]</a>. Szkic IETF istnieje od sierpnia 2026, obecna wersja 02 z 2 listopada ma autorów z Anthropic, OpenAI, Okta, Defakto i Ping Identity <a class="ref" href="#zrodlo-21">[21]</a>. Anthropic opisał go szerzej 8 grudnia <a class="ref" href="#zrodlo-6">[6]</a>.

      - Status WAG: szkic IETF, 22 grudnia 2026 przyjęty przez grupę roboczą WIMSE, jeszcze nie RFC <a class="ref" href="#zrodlo-21">[21]</a>; publiczna beta w Claude Tag, prywatna w Claude Managed Agents; obsługują go serwery MCP Datadoga i PostHoga.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      |  WAG | • Koniec ze wspólnymi kluczami<br>• Da się odciąć jednego agenta<br>• Ślad, który agent co zrobił | • Szkic może się jeszcze zmienić<br>• Po stronie dostawców tożsamości wsparcie dopiero powstaje |

      </div>

      Tożsamość mówi, kto woła, ale nie mówi, do czego ma dostęp. Role (RBAC) dobrze opisują ludzi: księgowa widzi faktury, handlowiec klientów ze swojego regionu. Agent dostaje jednak konkretne zadanie: odpowiedz na to zgłoszenie, streść tę umowę. Dlatego przy agentach lepiej myśleć obiektami niż rolami: uprawnienie do tego dokumentu, tego zgłoszenia i tego klienta, na czas jednego zadania. Fachowo to autoryzacja na poziomie obiektu albo szerzej fine-grained authorization. Jej brak w API OWASP stawia na pierwszym miejscu listy API Security Top 10 z 2023 roku jako BOLA, Broken Object Level Authorization <a class="ref" href="#zrodlo-48">[48]</a>. Spotkasz też skrót OBAC, ale nie jest to ustalony termin, a w części narzędzi oznacza kontrolę dostępu opartą na organizacji <a class="ref" href="#zrodlo-49">[49]</a>.

      ReBAC opisuje uprawnienia jako relacje między użytkownikiem a konkretnym obiektem; tak działa Zanzibar, system autoryzacji Google <a class="ref" href="#zrodlo-50">[50]</a>, a jego otwarte odpowiedniki to OpenFGA i SpiceDB. ABAC liczy decyzję z atrybutów osoby, obiektu i sytuacji, zgodnie z wytycznymi NIST SP 800-162 <a class="ref" href="#zrodlo-51">[51]</a>. W OAuth konkretny zasób można wpisać do tokena przez Rich Authorization Requests, RFC 9396 <a class="ref" href="#zrodlo-52">[52]</a>. Specyfikacja MCP dopuszcza zakresy zależne od argumentów zapytania, ale autoryzacji per obiekt sama nie definiuje <a class="ref" href="#zrodlo-28">[28]</a>.

      Wdrożenie jest trudne, co widać w badaniach:

      - zespół Cisco pokazał, że gdy model dobiera zakresy uprawnień do zadania, robi to tym gorzej, im więcej zakresów zadanie wymaga <a class="ref" href="#zrodlo-53">[53]</a>;
      - AgentSentry nadaje uprawnienia na czas jednego zadania i cofa je po jego końcu; w demonstracji zablokowało to wstrzyknięte polecenie przekazania prywatnych maili <a class="ref" href="#zrodlo-54">[54]</a>;
      - AC4A ogranicza agenta do par zasób i akcja, ale autorzy przyznają, że nie sprawdzi, czy agent wybrał właściwą akcję <a class="ref" href="#zrodlo-55">[55]</a>;
      - w RAG każdy znaleziony dokument trzeba jeszcze sprawdzić pod kątem uprawnień użytkownika, co dokumentacja OpenFGA opisuje jako krok najczęściej robiony po wyszukiwaniu <a class="ref" href="#zrodlo-56">[56]</a>.

      OWASP w opisie ryzyka nadmiernej sprawczości (LLM06) radzi wprost, żeby autoryzację robić w systemach docelowych, a nie polegać na modelu <a class="ref" href="#zrodlo-57">[57]</a>.

      - Zagrożenie: wspólny klucz API to dokładnie ten problem, który opisywałem przy zasadzie minimalnych uprawnień.

      ### 8. Płatności

      To najmłodsza warstwa i najbardziej rozdrobniona. Cztery propozycje rozwiązują różne kawałki.

      AP2, Agent Payments Protocol od Google, z września 2025 <a class="ref" href="#zrodlo-58">[58]</a>. Rozszerza A2A o podpisane „mandaty”, czyli dowód, że użytkownik zgodził się na konkretny zakup. W kwietniu 2026 Google przekazał AP2 do FIDO Alliance, organizacji odpowiedzialnej za klucze dostępu (passkeys) <a class="ref" href="#zrodlo-59">[59]</a>.
      - Status: wersja 0.2.0 z 28.04.2026, od kwietnia w FIDO Alliance.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      | AP2 | Zgodę użytkownika potwierdza podpis kryptograficzny | Wersja 0.2, związany z A2A |

      </div>


      Agentic Commerce Protocol od OpenAI i Stripe, z września 2025, napędza zakupy w ChatGPT <a class="ref" href="#zrodlo-18">[18]</a>. Stripe wymienia dziś wśród twórców także Metę.
      - Status: beta, wersja 2026-04-17.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      |  Agentic Commerce Protocol | Działa w produkcie z ogromną liczbą użytkowników | • Nadal beta<br>• W praktyce związany ze Stripe |

      </div>


      x402 od Coinbase używa kodu HTTP 402 Payment Required: serwer odpowiada ceną, klient płaci, najczęściej stablecoinem, i ponawia zapytanie <a class="ref" href="#zrodlo-60">[60]</a>. Od lipca 2026 prowadzi go x402 Foundation przy Linux Foundation, z Cloudflare, Google, Stripe i Visą <a class="ref" href="#zrodlo-61">[61]</a>.
      - Status: wersja 2 od grudnia 2025, fundacja przy Linux Foundation.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      |  x402 | • Prosty pomysł zgodny z HTTP<br>• Dobry do mikropłatności między maszynami | Opiera się głównie na kryptowalutach, co w wielu firmach kończy rozmowę. Według Crypto Briefing, który powołuje się na Token Terminal, wartość płatności agentów AI w blockchainie, ogółem, nie tylko przez x402, spadła od szczytu z listopada 2025 o 94,5%, z 29 mln do 1,59 mln dolarów w październiku 2026 <a class="ref" href="#zrodlo-62">[62]</a> |

      </div>


      UCP, Universal Commerce Protocol od Google, ze stycznia 2026, obejmuje wyszukanie produktu, koszyk i zamówienie, współpracuje z AP2, A2A i MCP <a class="ref" href="#zrodlo-63">[63]</a>.
      - Status: opublikowany w styczniu 2026, wersje oznaczane datą, najnowsza 2026-08-25 <a class="ref" href="#zrodlo-63">[63]</a>.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      | UCP | Obejmuje cały zakup, od wyszukania produktu po zamówienie | Najmłodszy z czterech |

      </div>


      Agent dostaje też inne warunki niż człowiek. 1 lipca 2025 Cloudflare ogłosił domyślne blokowanie crawlerów AI na nowych domenach i uruchomił testy pay per crawl: właściciel strony ustala cenę za każde zapytanie bota, a serwer odpowiada kodem 402 <a class="ref" href="#zrodlo-64">[64]</a> <a class="ref" href="#zrodlo-65">[65]</a>. Od lipca 2026 każdy klient Cloudflare ma osobne ustawienia dla botów wyszukiwarek, agentów i trenowania modeli <a class="ref" href="#zrodlo-66">[66]</a>. Agent może więc płacić za treść, którą człowiek czyta za darmo, albo widzieć inną cenę. Badań, które pokazałyby sklepy podające agentom inne ceny niż ludziom, nie znalazłem, więc traktuję to jako ryzyko. Wiadomo za to, że agenci zakupowi reagują na inne sygnały niż ludzie: w badaniu ACES rzadziej wybierali oferty oznaczone jako sponsorowane, a ich wrażliwość na cenę mocno różniła się między modelami <a class="ref" href="#zrodlo-67">[67]</a>.

      Pojawia się też pomysł osobnego internetu dla agentów. MIT w projekcie NANDA proponuje indeks agentów, który działałby obok DNS <a class="ref" href="#zrodlo-68">[68]</a>. Microsoft pokazał NLWeb, w którym każda strona może działać jako serwer MCP <a class="ref" href="#zrodlo-69">[69]</a>. Cloudflare weryfikuje boty i agentów podpisem Web Bot Auth <a class="ref" href="#zrodlo-70">[70]</a>, a nad tym mechanizmem pracuje grupa robocza IETF <a class="ref" href="#zrodlo-71">[71]</a>. W produkcji działa na razie weryfikacja podpisów w Cloudflare, reszta to propozycje.

      - Zagrożenie: AP2 we własnym modelu zagrożeń zakłada, że wstrzyknięcia poleceń nie da się zablokować, i dlatego opiera się na podpisanej zgodzie użytkownika zamiast na zaufaniu do agenta <a class="ref" href="#zrodlo-72">[72]</a>.

      ### 9. Środowiska uruchomieniowe

      Agent, który pisze i uruchamia kod, potrzebuje miejsca, gdzie zrobi to bez dostępu do reszty systemu. W październiku 2026 AAIF przyjęła dwa projekty z tej warstwy <a class="ref" href="#zrodlo-9">[9]</a>.

      OpenSandbox od Alibaby to platforma piaskownic dla agentów: jedno API, SDK w Pythonie, Javie, TypeScripcie, .NET i Go, uruchamianie na Dockerze albo Kubernetesie, izolacja przez mikromaszyny Firecracker albo Kata, reguły ruchu wychodzącego i sejf na poświadczenia <a class="ref" href="#zrodlo-73">[73]</a>. Ma też własny serwer MCP.
      - Status: projekt AAIF na licencji Apache 2.0, wersja 1.3.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      |  OpenSandbox | • Można postawić u siebie zamiast płacić za piaskownice w chmurze<br>• Mocna izolacja i kontrola ruchu wychodzącego | • Kubernetes i Firecracker to realna praca operacyjna<br>• Nie znalazłem publicznie opisanych wdrożeń poza Alibabą |

      </div>


      OpenEnv, który do AAIF wniósł Hugging Face (w komitecie projektu jest też m.in. zespół PyTorch z Mety), to framework do środowisk uczenia ze wzmocnieniem. Środowisko działa jako kontener z interfejsem w stylu Gym i przez MCP <a class="ref" href="#zrodlo-74">[74]</a>. Gotowych środowisk jest ponad 40.
      - Status: projekt AAIF, wersja 1.0 od 10.12.2026, obecnie 1.2.0. README nadal ostrzega, że to wczesny etap i API może się zmienić <a class="ref" href="#zrodlo-74">[74]</a>.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      |  OpenEnv | To samo środowisko służy do treningu i do oceny agenta, a narzędzia przez MCP są te same co na produkcji | • Przydaje się głównie przy dotrenowywaniu modeli; jeśli składasz agentów z gotowych, raczej Cię nie dotyczy<br>• README nadal ostrzega przed zmianami API |

      </div>

      - Zagrożenie: piaskownica chroni tylko tak, jak ją skonfigurujesz; otwarty ruch wychodzący albo zamontowane poświadczenia znoszą izolację.

      ### 10. Obserwowalność: OpenTelemetry GenAI

      OpenTelemetry to standard zbierania śladów, metryk i logów. Grupa GenAI opisuje, jakie atrybuty ma mieć span (pojedynczy krok śladu) wywołania modelu, narzędzia, agenta i MCP <a class="ref" href="#zrodlo-20">[20]</a>. W 2026 roku przeniosła się do osobnego repozytorium.

      - Status: w rozwoju, pierwsze osobne wydanie 0.1.0 z 21.11.2026, bez wersji stabilnej i bez terminu stabilizacji <a class="ref" href="#zrodlo-20">[20]</a>.

      <div class="tabela-plusy-minusy">

      | Standard | Plusy | Minusy |
      |---|---|---|
      |  OpenTelemetry GenAI | Ślady agenta trafiają do tych samych narzędzi co reszta systemu (Grafana, Datadog, Langfuse) | • Nazwy atrybutów mogą się jeszcze zmienić<br>• Frameworki obsługują je w różnym stopniu |

      </div>

      - Zagrożenie: w śladach łatwo zapisać treść promptów i odpowiedzi razem z danymi osobowymi; to trzeba świadomie wyłączyć albo maskować.

      <figure>
      <a class="fig-zoom" href="/media/blog/protokoly-agentow-ai/protokoly-os.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/protokoly-agentow-ai/protokoly-os.svg" alt="Oś czasu standardów agentowych od function calling w czerwcu 2023 do artykułu Anthropic o WAG w grudniu 2026, w pięciu torach: model i narzędzia, MCP, agenci i interfejs, tożsamość i płatności, fundacje" loading="lazy"></a>
      <figcaption>Większość stabilnych wersji pojawiła się w 2026 roku.</figcaption>
      </figure>
  - name: "Głębia"
    audience: "Dla inżyniera, który pisze serwer MCP albo agenta i chce znać pułapki"
    body: |
      ### Przykład mediascribe: jedna decyzja, kilka warstw

      mediascribe to mój serwer MCP do transkrypcji filmów z YouTube i lokalnych plików audio <a class="ref" href="#zrodlo-75">[75]</a>. Jest publiczny, na licencji Apache 2.0, zbudowany na FastMCP 4.2. Poniżej to, czego nauczyła mnie zmiana z „działa u mnie” na „może to postawić ktoś inny”.

      stdio było pierwsze, bo nie wymaga niczego: klient uruchamia serwer jako proces i rozmawia z nim przez wejście i wyjście standardowe. Nie ma tokena, portu ani sieci. Głównie chodziło mi jednak o GPU: serwer działa natywnie, więc na Macu używa Metal do Whispera. Docker na Macu nie ma dostępu do GPU Apple i Whisper liczy wtedy na procesorze <a class="ref" href="#zrodlo-75">[75]</a>. Dla jednej osoby na jednym komputerze stdio wciąż jest najlepszym wyborem.

      HTTP było warunkiem, żeby dać serwer innym. W README opisuję teraz jako zalecaną drogę kontener tylko do odczytu, bez uprawnień roota, nasłuchujący na `127.0.0.1`, z tokenem Bearer <a class="ref" href="#zrodlo-75">[75]</a>. Po HTTP serwer dostaje ograniczenie liczby zapytań i rozmiaru zapytania, a w statusie przestaje pokazywać ścieżki do katalogów <a class="ref" href="#zrodlo-76">[76]</a>. Narzędzie `transcribe_file`, które czyta lokalne pliki, działa tylko po stdio i tylko z katalogów wskazanych w konfiguracji. Serwer wystawiony w sieci nie powinien czytać plików z dysku na prośbę kogokolwiek z tokenem.

      Rozszerzenia MCP nauczyły mnie robić warianty zapasowe. Długie transkrypcje idą przez Tasks, rozszerzenie MCP do zadań w tle, ale dla klientów, które go nie znają, są narzędzia `start_job` i `job_status` na tej samej kolejce. Trzy skille idą przez rozszerzenie Skills, czyli serwowanie pakietów Agent Skills z serwera MCP, a dla klientów bez niego te same instrukcje są dostępne jako prompty MCP <a class="ref" href="#zrodlo-77">[77]</a>. Sam to odczułem: Claude Code korzysta ze skilli z serwera, ale nie pokazuje mi ich jako komend `/`, więc zapasowe prompty MCP przydały się od razu.

      Zestaw MCP Conformance chodzi u mnie w CI i blokuje wydanie, jeśli nie przejdzie <a class="ref" href="#zrodlo-78">[78]</a>. Testuje wersję 2026-07-28. Na początku musiałem przypiąć wersję alfa 0.2, bo stabilna linia 0.1 tej wersji specyfikacji nie zna. Od 17 grudnia 2026 jest stabilna 0.2.0 i na niej chodzi teraz moje CI. Lista oczekiwanych błędów jest długa, ale prawie wszystkie wynikają z tego, że scenariusze wołają narzędzia testowe z serwera wzorcowego, których serwer domenowy nie ma. Zestaw nie umie też wysłać nagłówka `Authorization`, więc w CI stoi przed serwerem małe proxy, które go dokleja <a class="ref" href="#zrodlo-79">[79]</a>.

      Przy okazji wyszło, że framework nie zawsze realizuje protokół co do litery. FastMCP (sprawdzone w 4.2.7 i 4.2.11) na wywołanie nieznanego narzędzia odpowiada wynikiem z flagą błędu zamiast błędu JSON-RPC. Poprawka wymagałaby zmiany w samym FastMCP, więc opisałem to w pliku oczekiwanych błędów <a class="ref" href="#zrodlo-79">[79]</a>.

      ### Co zmieniła bezstanowość MCP

      Jeśli masz serwer pisany pod wersję 2025-11-25 albo starszą, wersja 2026-07-28 zmienia kilka rzeczy <a class="ref" href="#zrodlo-11">[11]</a>:

      - nie ma `initialize` ani nagłówka `Mcp-Session-Id`; kontekst idzie w `_meta` każdego zapytania, a serwer musi obsłużyć `server/discover`, które zwraca jego możliwości (klient może, ale nie musi go wołać);
      - elicitation (prośba serwera o dane od użytkownika) i sampling (prośba serwera o wywołanie modelu po stronie klienta) idą przez zapytania wieloetapowe: serwer zwraca `input_required`, klient odpowiada nowym zapytaniem;
      - nagłówki `Mcp-Method` i `Mcp-Name` pozwalają bramce, czyli pośrednikowi między agentem a serwerami, kierować ruch bez parsowania treści, a odpowiedzi z listami da się cache'ować;
      - znika wznawianie strumienia przez `Last-Event-ID`;
      - Roots (katalogi udostępniane serwerowi), Sampling i Logging są wycofywane z co najmniej rocznym wsparciem;
      - w autoryzacji dochodzi walidacja `iss` (RFC 9207), a dynamiczna rejestracja klientów ustępuje dokumentom metadanych klienta;
      - Tasks przeszły z rdzenia do rozszerzenia.

      Stary transport HTTP z SSE warto utrzymywać obok nowego tylko dla starych klientów i tylko do końca okresu przejściowego.

      ### Czym testować

      - MCP Inspector, oficjalny klient testowy: interfejs w przeglądarce, CLI i TUI; wołasz narzędzia, czytasz zasoby i prompty, sprawdzasz OAuth i widzisz każdą wiadomość. Wersja 2.0 wyszła razem ze specyfikacją 2026-07-28, obecnie 2.21 <a class="ref" href="#zrodlo-80">[80]</a>.
      - MCP Conformance, oficjalny zestaw scenariuszy dla klientów i serwerów <a class="ref" href="#zrodlo-81">[81]</a>. Plus: łapie odstępstwa od specyfikacji, których nie widać w ręcznych testach. Minus: wiele scenariuszy zakłada narzędzia serwera wzorcowego, więc przy własnym serwerze potrzebujesz listy oczekiwanych błędów. Wersję 2026-07-28 obsługuje stabilna 0.2.0 z 17.12.2026.
      - Tester zgodności Open Responses, wspólnej specyfikacji API do modeli, dla dostawców tego API <a class="ref" href="#zrodlo-24">[24]</a>.

      ### Frameworki: kto co obsługuje

      Frameworki to biblioteki, które standardy implementują, każda w innym zakresie. W kolumnie „Obsługuje”: A2A to rozmowa agenta z agentem, AG-UI i A2UI to interfejs, Agent Skills to pakiety instrukcji, Open Responses to wspólne API do modeli. Wersje według GitHuba na 28.12.2026.

      | Framework | Czym jest | Obsługuje | Wersja |
      |---|---|---|---|
      | FastMCP (Prefect) | nakładka do pisania serwerów i klientów MCP | MCP | 4.2.11 |
      | LangGraph (LangChain) | graf stanu dla agentów | MCP przez adaptery; A2A i AG-UI przez platformę | 1.3.6 |
      | DSPy (Stanford) | optymalizacja promptów zamiast pisania ich ręcznie | narzędzia MCP | 3.5.1 |
      | Pydantic AI | agenci z typowaniem w Pythonie | MCP, A2A, AG-UI | 2.85.0 |
      | CrewAI | zespoły agentów i przepływy | MCP, A2A | 1.15.56 |
      | Microsoft Agent Framework | następca AutoGen i Semantic Kernel | MCP, A2A 1.0, AG-UI | Python 1.29.0, .NET 1.29.0 |
      | OpenAI Agents SDK | agenci na Responses API | MCP | 0.30.0 |
      | Claude Agent SDK | silnik Claude Code jako biblioteka | MCP, Agent Skills | Python 0.2.205, TS 0.3.358 |
      | Google ADK | zestaw do budowy agentów | A2A, MCP, A2UI | Python 2.17.1 |
      | LlamaIndex | RAG i przepływy agentów | narzędzia MCP | 0.14.26 |
      | Mastra | agenci w TypeScripcie | MCP (klient i serwer), AG-UI | core 1.91.0 |
      | smolagents (Hugging Face) | minimalni agenci piszący kod | narzędzia MCP | 1.26.2 |
      | Vercel AI SDK | SDK niezależne od dostawcy | function calling, MCP; Open Responses przez AI Gateway | 7.1.21 |
      | Strands Agents (AWS) | SDK do agentów działające w Twoim procesie, bez hostowanej warstwy sterującej | MCP, A2A | Python 1.71.0, TS 1.30.0 |
      | kagent (CNCF) | agenci jako zasoby Kubernetesa, zarządzani przez `kubectl` | MCP, A2A | 1.1.1 |
      | Dapr Agents (CNCF) | trwali agenci na Dapr, z orkiestracją przepływów | MCP | 1.3.0 |
      | n8n | automatyzacja przepływów z węzłami AI | MCP (klient i serwer) | 3.7.6 |
      | Windmill | platforma skryptów, przepływów i agentów do postawienia u siebie | MCP (klient i serwer; skrypty i przepływy jako narzędzia) | 1.921.2 |

      MCP obsługuje każdy z nich, więc nie jest już kryterium wyboru. A2A albo AG-UI obsługuje mniej niż połowa. SDK od OpenAI i Anthropic nadal mają stabilne wersje 0.x (OpenAI testuje już 1.0 alfa), mimo że stoją za nimi produkty używane na co dzień.

      Dla tych, którzy trzymają infrastrukturę na Kubernetesie, ciekawe są kagent, w którym agent jest zasobem klastra zarządzanym przez `kubectl` <a class="ref" href="#zrodlo-82">[82]</a>, oraz Dapr Agents, czyli agenci działający przy sidecarze Dapr i wdrażani jak reszta usług <a class="ref" href="#zrodlo-83">[83]</a>. n8n ma węzły klienta i serwera MCP, więc przepływ z n8n może wołać serwery MCP albo sam być serwerem dla agenta <a class="ref" href="#zrodlo-84">[84]</a>. Podobnie Windmill, na którym działa automatyka publikacji tego bloga: jako serwer MCP wystawia agentom wybrane skrypty i przepływy jako narzędzia, a jego agenci sami mogą korzystać z cudzych serwerów MCP <a class="ref" href="#zrodlo-85">[85]</a>. Osobną kategorią są silniki trwałego wykonania, takie jak Temporal: gdy proces agenta padnie w połowie zadania, Temporal odtwarza historię zdarzeń i wznawia pracę od ostatniego zapisanego kroku, a wywołania modelu i narzędzi zapisuje jako osobne aktywności <a class="ref" href="#zrodlo-86">[86]</a>.

      ### Pułapki

      - Trzy różne ACP: Agent Client Protocol (edytory), dawny Agent Communication Protocol od IBM (wchłonięty przez A2A) i Agentic Commerce Protocol (płatności).
      - „MCP Registry” w ofercie dostawców to zwykle ich własny produkt, a nie oficjalny rejestr, który nadal jest w preview.
      - Statusy rozszerzeń MCP potrafią różnić się między stroną specyfikacji a repozytorium. Przed wdrożeniem sprawdź macierz obsługi w klientach <a class="ref" href="#zrodlo-29">[29]</a>.
      - Specyfikacja MCP wycofuje funkcje z rocznym okresem przejściowym. Przypnij wersję protokołu w testach, tak jak ja w Conformance, i sprawdzaj ją przy każdej nowej wersji.
footer: |
  <p style="font-size:0.85em;color:#8d837c">Jak powstał ten tekst: na bazie mojej pracy nad serwerem MCP mediascribe i przeglądu specyfikacji. Przy researchu, sprawdzaniu źródeł, redakcji i grafikach pomagał mi Claude, czyli AI. Ilustrację na górze wygenerował lokalnie model Z-Image-Turbo. Przykłady i wnioski są moje, a twierdzenia, które nie pochodzą z mojej pracy, mają źródła na liście poniżej. Statusy i wersje według stanu na 28.12.2026.</p>

  ## Źródła

  1. <span id="zrodlo-1"></span>OpenAI, [„Function calling and other API updates”](https://openai.com/index/function-calling-and-other-api-updates/), 13.06.2023.
  2. <span id="zrodlo-2"></span>[Specyfikacja MCP](https://modelcontextprotocol.io/specification/latest).
  3. <span id="zrodlo-3"></span>[A2A Protocol](https://a2a-protocol.org).
  4. <span id="zrodlo-4"></span>[AG-UI](https://docs.ag-ui.com).
  5. <span id="zrodlo-5"></span>[A2UI](https://a2ui.org).
  6. <span id="zrodlo-6"></span>Anthropic, [„Workload Authorization Grant”](https://claude.com/resources/articles/workload-authorization-grant), 8.12.2026.
  7. <span id="zrodlo-7"></span>Linux Foundation, [„Linux Foundation announces the formation of the Agentic AI Foundation”](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation), 9.12.2025.
  8. <span id="zrodlo-8"></span>AAIF, [„A2A joins AAIF”](https://aaif.io/blog/a2a-joins-aaif), 17.08.2026.
  9. <span id="zrodlo-9"></span>AAIF, [„Agentic AI Foundation announces four new projects”](https://aaif.io/news/agentic-ai-foundation-announces-four-new-projects), 22.10.2026.
  10. <span id="zrodlo-10"></span>Anthropic, [„Donating Agent Skills to the Agentic AI Foundation”](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation), 22.10.2026.
  11. <span id="zrodlo-11"></span>MCP, [changelog wersji 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) i [wpis na blogu](https://blog.modelcontextprotocol.io/posts/2026-07-28/).
  12. <span id="zrodlo-12"></span>MCP, [Transports](https://modelcontextprotocol.io/specification/latest/basic/transports).
  13. <span id="zrodlo-13"></span>MCP, [ogłoszenie MCP Apps](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/), 26.01.2026; [dokumentacja](https://modelcontextprotocol.io/extensions/apps/overview).
  14. <span id="zrodlo-14"></span>A2A, [wydanie v1.0.0](https://github.com/a2aproject/A2A/releases/tag/v1.0.0), 12.03.2026.
  15. <span id="zrodlo-15"></span>Google, [„A2UI 1.0”](https://developers.googleblog.com/en/a2ui-10-build-delightful-fast-reliable-agentic-experiences/), 11.11.2026; [stan rendererów](https://a2ui.org/concepts/sdks/).
  16. <span id="zrodlo-16"></span>[Agent Skills: specyfikacja](https://agentskills.io/specification).
  17. <span id="zrodlo-17"></span>[Agent Client Protocol](https://agentclientprotocol.com).
  18. <span id="zrodlo-18"></span>[Agentic Commerce Protocol](https://agenticcommerce.dev); [Stripe](https://docs.stripe.com/agentic-commerce/protocols/acp).
  19. <span id="zrodlo-19"></span>[Oficjalny rejestr MCP](https://registry.modelcontextprotocol.io/); [ogłoszenie preview](https://blog.modelcontextprotocol.io/posts/2025-09-08-mcp-registry-preview/), 8.09.2025; [README](https://github.com/modelcontextprotocol/registry): API zamrożone w wersji v0.1, GA później.
  20. <span id="zrodlo-20"></span>OpenTelemetry, [GenAI semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) i [wydanie 0.1.0](https://github.com/open-telemetry/semantic-conventions-genai/releases/tag/v0.1.0).
  21. <span id="zrodlo-21"></span>Carleton i in., [draft-carleton-workload-authz-grant-02](https://datatracker.ietf.org/doc/draft-carleton-workload-authz-grant/), 2.11.2026; [historia](https://datatracker.ietf.org/doc/draft-carleton-workload-authz-grant/history/): przyjęty przez WIMSE 22.12.2026.
  22. <span id="zrodlo-22"></span>[llms.txt](https://llmstxt.org), Jeremy Howard, 09.2024.
  23. <span id="zrodlo-23"></span>OpenAI, [„Introducing Structured Outputs in the API”](https://openai.com/index/introducing-structured-outputs-in-the-api/), 6.08.2024.
  24. <span id="zrodlo-24"></span>[Open Responses: specyfikacja](https://openresponses.org/specification).
  25. <span id="zrodlo-25"></span>[Open Responses: strona projektu](https://www.openresponses.org/), lista wspierających.
  26. <span id="zrodlo-26"></span>The New Stack, [„OpenAI donates Open Responses”](https://thenewstack.io/openai-donates-open-responses/).
  27. <span id="zrodlo-27"></span>Anthropic, [„Introducing the Model Context Protocol”](https://www.anthropic.com/news/model-context-protocol), 25.11.2024.
  28. <span id="zrodlo-28"></span>MCP, [Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization).
  29. <span id="zrodlo-29"></span>MCP, [macierz obsługi rozszerzeń w klientach](https://modelcontextprotocol.io/extensions/client-matrix) i [etapy rozszerzeń](https://modelcontextprotocol.io/extensions/overview).
  30. <span id="zrodlo-30"></span>MCP, [SEP-1865: MCP Apps](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp).
  31. <span id="zrodlo-31"></span>MCP, [specyfikacja MCP Apps 2026-01-26](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx) i [przegląd](https://modelcontextprotocol.io/extensions/apps/overview): zasób `ui://` deklarowany w opisie narzędzia, CSP `default-src 'none'`.
  32. <span id="zrodlo-32"></span>MCP, [SEP-2640: Skills extension](https://modelcontextprotocol.io/seps/2640-skills-extension); [przegląd](https://modelcontextprotocol.io/extensions/skills/overview).
  33. <span id="zrodlo-33"></span>MCP, [SEP-3398: Release cycle updates](https://modelcontextprotocol.io/seps/3398-release-cycle-updates), przyjęty 14.10.2026.
  34. <span id="zrodlo-34"></span>Invariant Labs, [„MCP Security Notification: Tool Poisoning Attacks”](https://invariantlabs.ai/blog/mcp-security-notification), 04.2025.
  35. <span id="zrodlo-35"></span>MCP, [Security Best Practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices).
  36. <span id="zrodlo-36"></span>Anthropic, [Claude Code: plugins](https://code.claude.com/docs/en/plugins/overview) i [komponenty pluginu](https://code.claude.com/docs/en/plugins/components), [bezpieczeństwo](https://code.claude.com/docs/en/plugins/security).
  37. <span id="zrodlo-37"></span>Snyk, [„ToxicSkills: malicious AI agent skills on ClawHub”](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/), 5.02.2026.
  38. <span id="zrodlo-38"></span>[AGENTS.md](https://agents.md).
  39. <span id="zrodlo-39"></span>Gloaguen, Mündler-Sasahara, Müller, Raychev, Vechev, [„Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?”](https://arxiv.org/abs/2602.11988), arXiv 2602.11988, 2026.
  40. <span id="zrodlo-40"></span>NVIDIA, [„Mitigating indirect AGENTS.md injection attacks in agentic environments”](https://developer.nvidia.com/blog/mitigating-indirect-agents-md-injection-attacks-in-agentic-environments/).
  41. <span id="zrodlo-41"></span>Ahrefs, [„We Analyzed 137K Sites: 97% of llms.txt Files Never Get Read”](https://ahrefs.com/blog/llmstxt-study/), dane z 05.2026.
  42. <span id="zrodlo-42"></span>Alon Hertz, [„Data became code: we ran code inside Fortune 500s using files they published for AI agents”](https://medium.com/@alonhertz1/data-became-code-we-ran-code-inside-fortune-500s-using-files-they-published-for-ai-agents-0cd67ffbbffc); relacja: [Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/researchers-easily-trick-fortune-500-companies-ai-agents-into-running-arbitrary-code-supply-chain-attack-via-llms-txt-guidance-file-illustrates-how-data-has-become-code), 2.09.2026.
  43. <span id="zrodlo-43"></span>AAIF, [„agentgateway joins AAIF”](https://aaif.io/blog/agentgateway-joins-aaif-as-an-open-gateway-for-agentic-ai-infrastructure), 4.06.2026.
  44. <span id="zrodlo-44"></span>A2A, [specyfikacja 1.0, §8.4](https://a2a-protocol.org/latest/specification/).
  45. <span id="zrodlo-45"></span>Palo Alto Unit 42, [„Agent session smuggling in Agent2Agent systems”](https://unit42.paloaltonetworks.com/agent-session-smuggling-in-agent2agent-systems/).
  46. <span id="zrodlo-46"></span>W3C Web Machine Learning CG, [WebMCP](https://webmachinelearning.github.io/webmcp), Draft Community Group Report, 24.12.2026; [zmiana na `ToolManager`](https://github.com/webmachinelearning/webmcp/pull/416), 14.12.2026.
  47. <span id="zrodlo-47"></span>Chrome for Developers, [WebMCP origin trial](https://developer.chrome.com/blog/ai-webmcp-origin-trial), 9.06.2026, i [Shopify o WebMCP](https://developer.chrome.com/blog/ai-shopify-webmcp-origin-trial), 2.12.2026; [Intent to Ship: WebMCP](https://chromestatus.com/feature/5117755740913664), 23.12.2026.
  48. <span id="zrodlo-48"></span>OWASP, [API1:2023 Broken Object Level Authorization](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization).
  49. <span id="zrodlo-49"></span>Oracle, [Organization-based access control](https://docs.oracle.com/en/cloud/saas/cx-unity/cx-unity-user/Help/Account/Organization_based_access.htm), przykład innego znaczenia skrótu OBAC.
  50. <span id="zrodlo-50"></span>Pang i in., [„Zanzibar: Google's Consistent, Global Authorization System”](https://www.usenix.org/conference/atc19/presentation/pang), USENIX ATC 2019.
  51. <span id="zrodlo-51"></span>NIST, [SP 800-162: Guide to Attribute Based Access Control](https://csrc.nist.gov/pubs/sp/800/162/upd2/final), 2014, aktualizacja 2019.
  52. <span id="zrodlo-52"></span>Lodderstedt, Richer, Campbell, [RFC 9396: OAuth 2.0 Rich Authorization Requests](https://www.rfc-editor.org/rfc/rfc9396), 05.2023.
  53. <span id="zrodlo-53"></span>El Helou i in. (Cisco), [„Delegated Authorization for Agents Constrained to Semantic Task-to-Scope Matching”](https://arxiv.org/abs/2510.26702), arXiv 2510.26702, 10.2025.
  54. <span id="zrodlo-54"></span>Cai i in., [„Who Grants the Agent Power? Defending Against Instruction Injection via Task-Centric Access Control”](https://arxiv.org/abs/2510.26212), arXiv 2510.26212, 10.2025.
  55. <span id="zrodlo-55"></span>Sharma, Grossman, [„AC4A: Access Control for Agents”](https://arxiv.org/abs/2603.20933), arXiv 2603.20933, 03.2026.
  56. <span id="zrodlo-56"></span>OpenFGA, [RAG authorization](https://openfga.dev/docs/modeling/agents/rag-authorization).
  57. <span id="zrodlo-57"></span>OWASP, [LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/).
  58. <span id="zrodlo-58"></span>Google, [AP2](https://github.com/google-agentic-commerce/AP2).
  59. <span id="zrodlo-59"></span>FIDO Alliance, [„Google donates Agent Payments Protocol to FIDO Alliance”](https://fidoalliance.org/google-donates-agent-payments-protocol-to-fido-alliance/), 29.04.2026.
  60. <span id="zrodlo-60"></span>[x402](https://github.com/x402-foundation/x402).
  61. <span id="zrodlo-61"></span>Linux Foundation, [start operacyjny x402 Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-ai-agents-and-applications), 14.07.2026.
  62. <span id="zrodlo-62"></span>Crypto Briefing za Token Terminal, [„AI agent payment value drops 94%”](https://cryptobriefing.com/ai-agent-payment-value-drops-94-percent/), 9.11.2026.
  63. <span id="zrodlo-63"></span>Google, [Universal Commerce Protocol](https://developers.google.com/universal-commerce-protocol); [wydania](https://github.com/Universal-Commerce-Protocol/ucp/releases).
  64. <span id="zrodlo-64"></span>Cloudflare, [„Content Independence Day: no AI crawl without compensation”](https://blog.cloudflare.com/content-independence-day-no-ai-crawl-without-compensation/), 1.07.2025.
  65. <span id="zrodlo-65"></span>Cloudflare, [„Introducing pay per crawl”](https://blog.cloudflare.com/introducing-pay-per-crawl/), 1.07.2025.
  66. <span id="zrodlo-66"></span>Cloudflare, [„Your site, your rules: new AI traffic options for all customers”](https://blog.cloudflare.com/content-independence-day-ai-options/), 1.07.2026.
  67. <span id="zrodlo-67"></span>Allouah, Besbes, Figueroa, Kanoria, Kumar, [„What Is Your AI Agent Buying? Evaluation, Biases, Model Dependence, & Emerging Implications for Agentic E-Commerce”](https://arxiv.org/abs/2508.02630), arXiv 2508.02630, 08.2025.
  68. <span id="zrodlo-68"></span>Raskar i in., [„Beyond DNS: Unlocking the Internet of AI Agents via the NANDA Index and Verified AgentFacts”](https://arxiv.org/abs/2507.14263), arXiv 2507.14263, 07.2025.
  69. <span id="zrodlo-69"></span>Microsoft, [„Microsoft Build 2025: the age of AI agents and building the open agentic web”](https://blogs.microsoft.com/blog/2025/05/19/microsoft-build-2025-the-age-of-ai-agents-and-building-the-open-agentic-web/), 05.2025.
  70. <span id="zrodlo-70"></span>Cloudflare, [Signed agents](https://developers.cloudflare.com/bots/concepts/bot/signed-agents).
  71. <span id="zrodlo-71"></span>IETF Web Bot Auth, [draft-ietf-webbotauth-httpsig-protocol](https://datatracker.ietf.org/doc/draft-ietf-webbotauth-httpsig-protocol/), 10.2026.
  72. <span id="zrodlo-72"></span>AP2, [Security and privacy considerations](https://ap2-protocol.org/ap2/security_and_privacy_considerations/).
  73. <span id="zrodlo-73"></span>[OpenSandbox](https://github.com/opensandbox-group/OpenSandbox).
  74. <span id="zrodlo-74"></span>[OpenEnv](https://github.com/openenv/OpenEnv); [wydania](https://github.com/openenv/OpenEnv/releases).
  75. <span id="zrodlo-75"></span>[mediascribe-mcp, README](https://github.com/DawidAdamski/mediascribe-mcp).
  76. <span id="zrodlo-76"></span>mediascribe-mcp, [server.py](https://github.com/DawidAdamski/mediascribe-mcp/blob/main/src/mediascribe_mcp/server.py): limity i ścieżki tylko po stdio.
  77. <span id="zrodlo-77"></span>mediascribe-mcp, [docs/skills.md](https://github.com/DawidAdamski/mediascribe-mcp/blob/main/docs/skills.md).
  78. <span id="zrodlo-78"></span>mediascribe-mcp, [workflow Conformance](https://github.com/DawidAdamski/mediascribe-mcp/blob/main/.github/workflows/conformance.yml).
  79. <span id="zrodlo-79"></span>mediascribe-mcp, [conformance/expected-failures.yaml](https://github.com/DawidAdamski/mediascribe-mcp/blob/main/conformance/expected-failures.yaml).
  80. <span id="zrodlo-80"></span>[MCP Inspector](https://github.com/modelcontextprotocol/inspector).
  81. <span id="zrodlo-81"></span>[MCP Conformance](https://github.com/modelcontextprotocol/conformance).
  82. <span id="zrodlo-82"></span>[kagent](https://github.com/kagent-dev/kagent), README: agenci jako zasoby Kubernetesa, MCP, A2A.
  83. <span id="zrodlo-83"></span>[Dapr Agents](https://github.com/dapr/dapr-agents), README: projekt CNCF, wykrywanie serwerów MCP.
  84. <span id="zrodlo-84"></span>n8n, [węzły MCP](https://github.com/n8n-io/n8n/tree/master/packages/%40n8n/nodes-langchain/nodes/mcp): McpClient, McpClientTool, McpRegistryClientTool, McpTrigger.
  85. <span id="zrodlo-85"></span>Windmill, [Windmill MCP](https://www.windmill.dev/docs/core_concepts/mcp), [AI agents: MCP tools](https://www.windmill.dev/docs/core_concepts/ai_agents) i [implementacja serwera MCP](https://github.com/windmill-labs/windmill/blob/main/backend/windmill-api/src/mcp/mod.rs): skrypty, przepływy i endpointy API jako narzędzia MCP.
  86. <span id="zrodlo-86"></span>Temporal, [Durable AI](https://docs.temporal.io/ai) i [Build durable AI agents with Pydantic AI and Temporal](https://temporal.io/blog/build-durable-ai-agents-pydantic-ai-and-temporal).
---
