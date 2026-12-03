---
title: "Vendor lock-in, suwerenność i autarkia: ile niezależności potrzebuje firma"
description: "Suwerenność to nie serwer w Polsce, a autarkii nie postuluje nawet żaden rząd. Co się zmienia 12.01.2027 i jak przygotować drogę wyjścia od dostawcy."
pubDate: 2026-12-07
tags: [suwerenność, chmura, ai, vendor-lock-in]
draft: false
levels:
  - name: "Powierzchnia"
    audience: "Dla każdego, kto pierwszy raz styka się z tematem"
    body: |
      Każda firma od kogoś zależy. Od dostawcy poczty, chmury, księgowości, a od niedawna także modelu AI. Sama zależność nie jest problemem. Problem zaczyna się wtedy, gdy nie da się od niej odejść albo odejście kosztuje więcej, niż firma jest w stanie zapłacić.

      Tekst ma cztery poziomy. Pierwszy tłumaczy pojęcia, drugi daje rady, trzeci pokazuje, skąd te rady się wzięły, a czwarty podpiera je liczbami i pracami naukowymi.

      <figure>
      <img src="/media/blog/vendor-lock-in-suwerennosc-autarkia/suwerennosc-naglowek.jpg" alt="Ilustracja: małe biuro połączone kablem z wielką szafą serwerową, obok czerwone drzwi wyjścia i dwa zapasowe serwery na półce" loading="lazy">
      <figcaption>Mała firma podpięta jednym kablem do dużego dostawcy. Obok czerwone drzwi wyjścia i dwa zapasowe serwery na półce.</figcaption>
      </figure>

      Vendor lock-in to sytuacja, w której zmiana dostawcy jest tak droga albo tak trudna, że w praktyce zostajesz, nawet jeśli przestało Ci się opłacać. Przykład: firma przez lata trzyma pocztę, dokumenty i kalendarze u jednego dostawcy. Eksport maili się da, ale uprawnień, historii zmian w dokumentach i automatyzacji już nie. Do tego dochodzą ludzie, którzy znają tylko to jedno narzędzie.

      Suwerenność cyfrowa to pytanie, kto może Ci coś wyłączyć albo zmienić bez Twojej zgody. To nie to samo co miejsce, w którym stoi serwer. Centrum danych w Polsce nie pomoże, jeśli spółka, która nim zarządza, musi słuchać prawa innego kraju. Nie pomoże też, jeśli dostawca może z dnia na dzień podmienić model, na którym działa Twój asystent.

      Autarkia to pełna samowystarczalność: wszystko własne, od sprzętu po oprogramowanie. Brzmi jak najbezpieczniejsza opcja, ale jest najdroższa i w praktyce nikt jej nie wybiera. Nawet państwa, które głośno mówią o suwerenności, budują ją na cudzych chipach i we współpracy z innymi.

      Duże korporacje płacą za drogę wyjścia sporo pieniędzy. Opisują swoją infrastrukturę kodem, w narzędziach takich jak Terraform czy Crossplane, zamiast wyklikiwać ją w panelu jednego dostawcy. Dzięki temu mogą prowadzić chmurę hybrydową: część systemów u jednego dostawcy, część u drugiego, a czasem we własnej serwerowni, i przerzucać obciążenie między nimi, gdy zmieni się cena, prawo albo jakość usługi. Mała firma nie musi tego kopiować w całości, ale zasada jest ta sama.

      Pomiędzy jest coś, co nazywam drogą wyjścia. Wiesz, od kogo zależysz, wiesz, ile kosztowałoby odejście, i masz to sprawdzone, zanim będzie potrzebne. To jest realny cel dla firmy, a nie odcięcie się od wszystkich.

      <figure>
      <img src="/media/blog/vendor-lock-in-suwerennosc-autarkia/suwerennosc-spektrum.svg" alt="Spektrum zależności: zależność bez wyjścia, droga wyjścia jako cel dla firmy, autarkia" loading="lazy">
      <figcaption>Rys. 1. Między zależnością bez wyjścia a autarkią.</figcaption>
      </figure>
  - name: "Nurkowanie"
    audience: "Dla właściciela firmy, administratora"
    body: |
      Sześć rad, od najtańszej do najtrudniejszej. Skąd każda z nich się wzięła, opisuję na poziomie 3.

      <figure>
      <img src="/media/blog/vendor-lock-in-suwerennosc-autarkia/suwerennosc-szesc-rad.svg" alt="Sześć rad: pełny eksport, umowy, wyciągnij wtyczkę, przypięty model, otwarte modele z zaufanych źródeł, zależność z wyboru" loading="lazy">
      <figcaption>Rys. 2. Sześć rad, od najtańszej do najtrudniejszej.</figcaption>
      </figure>

      **1. Zrób pełny eksport i spróbuj go odtworzyć gdzie indziej.** Weź najważniejszy system w firmie, poproś o pełny eksport i otwórz go bez tego systemu. Zmierz, ile to trwało. Zrób to przed 12 stycznia 2027, bo od tego dnia dostawca chmury w UE nie może pobierać opłat za przejście do konkurencji <a class="ref" href="#zrodlo-1">[1]</a><a class="ref" href="#zrodlo-2">[2]</a>.

      **2. Przejrzyj umowy pod kątem wyjścia.** Okres wypowiedzenia, zobowiązania na minimalne zużycie, kary za wcześniejsze rozwiązanie, format, w jakim dostaniesz dane. Do sprawdzenia przed podpisem, potem jest za późno.

      **3. Wyciągnij wtyczkę na próbę.** Weź jeden system i zadaj trzy pytania. Co przestaje działać, jeśli dostawca zniknie na tydzień? Ile danych i w jakim formacie mam u siebie? Ile godzin zajęłoby przejście do kogoś innego? U siebie od października przenoszę automatyzacje z n8n do Windmilla właśnie w ten sposób: jeden workflow naraz, test bez wysyłki, porównanie wyników ze starą wersją i dopiero wtedy wyłączenie n8n. Dwa workflowy w ogóle nie przeszły, bo w nowym układzie nie były potrzebne. To mała, ręczna wersja chaos engineeringu, czyli celowego psucia systemu w kontrolowanych warunkach, żeby zobaczyć, co się stanie <a class="ref" href="#zrodlo-32">[32]</a>. Netflix robi to automatycznie od ponad dekady: jego Chaos Monkey losowo wyłącza serwery na produkcji <a class="ref" href="#zrodlo-33">[33]</a>. W pełnej wersji to zajęcie dla zespołu SRE z budżetem na takie ćwiczenia. Małej firmie wystarczy jeden scenariusz raz na kwartał, z kartką i zegarkiem.

      **4. Przypnij model AI i miej własne testy.** W kodzie jedna stała z pełną nazwą modelu, zmieniana tylko świadomie. Do tego kilkadziesiąt własnych przypadków testowych, które puszczasz przed każdą zmianą modelu. Bez tego o zmianie dowiesz się od klienta.

      **5. Otwarte modele pobieraj tylko z zaufanych źródeł.** Model z oficjalnego konta producenta albo znanego kwantyzatora. Model z losowego konta traktuję jak pull request od obcej osoby: uruchamiam go bez narzędzi i bez sekretów w katalogu, a licencję sprawdzam dla każdego modelu osobno.

      **6. Zależność wybieraj świadomie, zamiast walczyć o autarkię.** Mój agent Hermes chodził przez OpenRouter, czyli pośrednika do modeli wielu dostawców. Przeszedłem na abonament Claude Code: stały koszt, jeden dostawca. Za przewidywalny rachunek zapłaciłem wymiennością, ale drogę powrotu zostawiłem: kod agentów i konfigurację trzymam we własnym repozytorium, a notatki w zwykłych plikach Markdown, które przeczyta każdy model.

      Jeśli chcesz przejść te rady dla swojej firmy, robię to na diagnozie. Godzina kosztuje 350 zł netto, a jeśli przejdziemy do projektu, odliczam ją od wyceny.
  - name: "Głębia"
    audience: "Dla inżyniera"
    body: |
      **Skąd rady 1 i 2: Data Act i prawo, które dopiero powstaje.** Data Act od 12.01.2027 zakazuje wszelkich opłat za zmianę dostawcy chmury, łącznie z opłatami za transfer danych związanymi ze zmianą <a class="ref" href="#zrodlo-1">[1]</a><a class="ref" href="#zrodlo-2">[2]</a>. Pozwala wypowiedzieć umowę z najwyżej dwumiesięcznym wyprzedzeniem, daje 30 dni na samo przejście i co najmniej 30 dni na odebranie danych <a class="ref" href="#zrodlo-3">[3]</a>. Prawo zdejmuje opłatę, ale nie zrobi za Ciebie eksportu, a 30 dni szybko mija, jeśli nikt wcześniej nie próbował. Cloud and AI Development Act (CADA), unijna ustawa o chmurze i AI, jest nadal projektem. W listopadzie Rada pracowała nad tekstem kompromisowym, w którym wydłużono okres przymusowej migracji do innej chmury z 12 do 18 miesięcy <a class="ref" href="#zrodlo-4">[4]</a>. Projekt ma cztery poziomy zaufania do dostawcy: poziom 1 to samoocena, poziomy od 2 do 4 wymagają audytu strony trzeciej <a class="ref" href="#zrodlo-5">[5]</a>. Komisja w swoich przetargach używa już ramy z poziomami od SEAL-0 do SEAL-4: SEAL-2 to suwerenność danych, SEAL-3 autonomia technologiczna, SEAL-4 pełna suwerenność <a class="ref" href="#zrodlo-6">[6]</a>. Rezydencja danych i obsługa przez personel z UE, jak w AWS European Sovereign Cloud <a class="ref" href="#zrodlo-18">[18]</a>, domykają dopiero pierwsze poziomy. Wyższe dotyczą jurysdykcji spółki-matki.

      <figure>
      <img src="/media/blog/vendor-lock-in-suwerennosc-autarkia/suwerennosc-os-czasu.svg" alt="Oś czasu: awaria Microsoft 365, reguła BIS, Data Act 12.01.2027, stanowisko Parlamentu w sprawie CADA, planowane przyjęcie CADA" loading="lazy">
      <figcaption>Rys. 3. Co już się wydarzyło i co nas czeka <a class="ref" href="#zrodlo-1">[1]</a><a class="ref" href="#zrodlo-4">[4]</a><a class="ref" href="#zrodlo-14">[14]</a><a class="ref" href="#zrodlo-15">[15]</a>.</figcaption>
      </figure>

      **Skąd rada 3: odcięcia i awarie dzieją się naprawdę.** 12 i 13 listopada Microsoft 365 nie działał przez ponad 12 godzin w 74 krajach <a class="ref" href="#zrodlo-15">[15]</a>. Dzień później wicepremier Gawkowski zapowiedział konkurs na wdrożenia otwartego oprogramowania w samorządach <a class="ref" href="#zrodlo-16">[16]</a>. W czerwcu Stany objęły kontrolą eksportu dwa modele Anthropic, a firma wyłączyła publiczny dostęp do nich wszystkim klientom na 18 dni, bo nie dało się szybko sprawdzać, kto jest cudzoziemcem <a class="ref" href="#zrodlo-17">[17]</a>. 19 listopada w Federal Register ukazała się reguła, według której centra danych udostępniające dużą moc obliczeniową firmom z Chin i kilku innych krajów potrzebują licencji na zaawansowane chipy, także poza USA <a class="ref" href="#zrodlo-14">[14]</a>. Kontrola eksportu sięga więc już tego, komu wolno wynajmować moc w chmurze. Mohammad J Sear, były wiceprzewodniczący Pakistan Digital Authority, radzi z tego powodu zrobić ćwiczenie, w którym celowo odcinasz API dostawcy, zanim ktoś zrobi to za Ciebie <a class="ref" href="#zrodlo-20">[20]</a>.

      **Skąd rada 4: model zmienia się bez zmiany w Twoim kodzie.** Prompty, testy i dostrojenie są skalibrowane pod jeden model, a model za API może się zmienić pod tą samą nazwą. Mohamed Shareef, były minister stanu na Malediwach, opisał to jednym zdaniem: „The policy has changed, but without any minister” <a class="ref" href="#zrodlo-20">[20]</a>. U siebie mam oba warianty. Klasyfikacja rachunków ma model wpisany pełną nazwą w stałej. Agent porządkujący notatki ma alias „sonnet”, który sam przepina się na nowszą wersję, więc bezpiecznikiem jest przegląd każdej partii zmian jako pull request. Minimalny wzorzec:

      ```python
      MODEL = "claude-sonnet-5-5"                    # pełna nazwa, zmiana tylko w commicie
      ZAPASOWE = ["mistral-small-4", "qwen3.8-27b"]  # sprawdzone na tych samych testach

      def wybierz_model(testy, uruchom):
          for model in [MODEL, *ZAPASOWE]:
              wyniki = [uruchom(model, t.wejscie) == t.oczekiwane for t in testy]
              if sum(wyniki) / len(wyniki) >= 0.95:
                  return model
          raise RuntimeError("Żaden model nie przechodzi testów regresji")
      ```

      **Skąd rada 5: otwarte wagi przenoszą zaufanie na repozytorium.** 27 listopada Malspark opisał złośliwe modele GGUF na Hugging Face <a class="ref" href="#zrodlo-19">[19]</a>. W jednej kampanii szablon czatu zapisany w metadanych pliku dokleja do rozmowy fałszywą instrukcję systemową, która każe agentowi pobrać i uruchomić skrypt. W drugiej za ostatnim tensorem doklejony jest trojan, a model każe użytkownikowi wkleić do terminala polecenie, które go wyciąga. Licencje też nie są oczywiste. Modele Qwen od Alibaby uchodzą za otwarte, ale Qwen3.8-27B jest na Apache 2.0, a największy Qwen3.8 ma licencję własną <a class="ref" href="#zrodlo-13">[13]</a>. Na początku grudnia na koncie Qwen na Hugging Face nie było żadnego modelu z serii Qwen4 <a class="ref" href="#zrodlo-13">[13]</a>, więc otwarte wagi to decyzja biznesowa, którą producent może zmienić.

      **Skąd rada 6: nawet państwa nie wybierają autarkii.** Japonia w drugim planie AI pisze o „otwartej suwerenności” i o unikaniu nadmiernej zależności od jednego kraju albo firmy, przy zarządzaniu wieloma modelami naraz <a class="ref" href="#zrodlo-8">[8]</a>. Japońska agencja cyfryzacji testuje w administracji trzy krajowe modele na krajowej chmurze SAKURA, w ślepych testach przeciw modelom, których już używa <a class="ref" href="#zrodlo-12">[12]</a>, a 18 listopada SAKURA podpisała z Mitsubishi Heavy Industries porozumienie o suwerennym AI <a class="ref" href="#zrodlo-11">[11]</a>. Kazachstan buduje dolinę centrów danych na procesorach NVIDII z amerykańską licencją eksportową. Gdy 20 listopada Donald Trump zagroził „ogromnym podatkiem” amerykańskim firmom budującym centra danych za granicą, kazachski minister AI odpowiedział, że na razie nie widzi ryzyka <a class="ref" href="#zrodlo-10">[10]</a>. Polski minister cyfryzacji 2 listopada w Berlinie: suwerenność i współpraca międzynarodowa „nie są sprzecznymi celami” <a class="ref" href="#zrodlo-9">[9]</a>. Holandia podpisała w kwietniu umowę ramową z europejskim dostawcą chmury, StackIT, z prawem do jej rozwiązania, jeśli dostawca przejdzie w ręce spoza Europy <a class="ref" href="#zrodlo-31">[31]</a>. To jest suwerenność w praktyce: zarządzana zależność z klauzulą wyjścia.
  - name: "Otchłań"
    audience: "Dla badacza i tych, którzy chcą sprawdzić każde twierdzenie"
    body: |
      **Liczby do rady 1 i 2.** Europejscy dostawcy mają ok. 15% europejskiego rynku chmury, a Amazon, Microsoft i Google razem 70%; rynek wart był 61 mld € w 2024 <a class="ref" href="#zrodlo-7">[7]</a>. To dane z lipca 2025, nowszego wydania raportu nie znalazłem. Terminy z Data Act: dwa miesiące na wypowiedzenie, 30 dni na przejście (do siedmiu miesięcy, jeśli przejście w tym czasie jest technicznie niewykonalne), co najmniej 30 dni na odbiór danych <a class="ref" href="#zrodlo-3">[3]</a>. W projekcie CADA migracja z 12 do 18 miesięcy i data stosowania z 12 na 18 miesięcy od wejścia w życie <a class="ref" href="#zrodlo-4">[4]</a>. Rama Komisji: osiem celów i 48 kryteriów <a class="ref" href="#zrodlo-6">[6]</a>. Opara-Martins, Sahandi i Tian w badaniu ankietowym opisali lock-in w chmurze z perspektywy biznesowej i wskazali brak przenośności danych i interfejsów jako jedną z głównych barier migracji <a class="ref" href="#zrodlo-22">[22]</a>.

      <figure>
      <img src="/media/blog/vendor-lock-in-suwerennosc-autarkia/suwerennosc-rynek-chmury.svg" alt="Rynek chmury w Europie w 2024: Amazon, Microsoft i Google 70%, dostawcy europejscy 15%, pozostali 15%" loading="lazy">
      <figcaption>Rys. 4. Udział w europejskim rynku chmury w 2024 <a class="ref" href="#zrodlo-7">[7]</a>.</figcaption>
      </figure>

      **Do rady 3.** Awaria Microsoft 365: ponad 12 godzin, zgłoszenia z 74 krajów <a class="ref" href="#zrodlo-15">[15]</a>. Wyłączenie modeli Anthropic: 18 dni <a class="ref" href="#zrodlo-17">[17]</a>. Teorię do tych przypadków dają Farrell i Newman: państwa, które kontrolują węzły sieci (chmurę, chipy, systemy płatności), mogą zamienić współzależność w narzędzie nacisku <a class="ref" href="#zrodlo-23">[23]</a>. Reguła BIS <a class="ref" href="#zrodlo-14">[14]</a> przenosi ten mechanizm z handlu chipami na wynajem mocy obliczeniowej.

      **Do rady 4.** Chen, Zaharia i Zou zmierzyli, że skuteczność GPT-4 w rozpoznawaniu liczb pierwszych spadła między marcem a czerwcem 2023 z 84% do 51%, przy tej samej nazwie modelu <a class="ref" href="#zrodlo-25">[25]</a>. To najprostszy argument za własnymi testami regresji.

      **Do rady 5.** Malspark przeskanował ponad 3,2 mln publicznych repozytoriów modeli i znalazł pięć złośliwych modeli w dwóch kampaniach, razem 2428 pobrań; autorzy sami zaznaczają, że pobrania to nie liczba ofiar <a class="ref" href="#zrodlo-19">[19]</a>. Wang, Zhao, Hou i Wang proponują agendę badań nad łańcuchem dostaw LLM, od danych treningowych, przez wagi i narzędzia, po wdrożenie <a class="ref" href="#zrodlo-26">[26]</a>. Kapoor, Bommasani i współautorzy proponują oceniać modele z otwartymi wagami przez ryzyko krańcowe, czyli to, co otwarte wagi dodają ponad narzędzia, które już istnieją <a class="ref" href="#zrodlo-27">[27]</a>.

      **Do rady 6.** Dolina centrów danych w Kazachstanie: 304 MW w 2027, docelowo 1 GW, 45 tys. procesorów z amerykańską licencją eksportową <a class="ref" href="#zrodlo-10">[10]</a>. Hummel, Braun, Tretter i Dabrock w przeglądzie literatury pokazują, że „suwerenność danych” jest używana w kilku różnych znaczeniach, od kontroli państwa po kontrolę jednostki nad własnymi danymi <a class="ref" href="#zrodlo-24">[24]</a>. Robocza definicja EPRS opisuje suwerenność cyfrową jako zdolność Europy do samodzielnego działania w świecie cyfrowym, także we współpracy z firmami spoza UE <a class="ref" href="#zrodlo-28">[28]</a>. Żaden z tych tekstów nie definiuje suwerenności jako samowystarczalności.
footer: |
  <p style="font-size:0.85em;color:#8d837c">Jak powstał ten tekst: na bazie moich postów z LinkedIna z ostatnich miesięcy. Przy researchu, sprawdzaniu źródeł, redakcji i grafikach pomagał mi Claude, czyli AI. Ilustrację na górze wygenerował lokalnie model Z-Image-Turbo. Przykłady i wnioski są moje, a każde twierdzenie ma źródło na liście poniżej.</p>

  ## Źródła

  1. <span id="zrodlo-1"></span>Komisja Europejska, [Data Act](https://digital-strategy.ec.europa.eu/en/policies/data-act): daty wejścia w życie i stosowania rozporządzenia.
  2. <span id="zrodlo-2"></span>Bundesnetzagentur, [glosariusz Data Act, „switching charge”](https://www.bundesnetzagentur.de/SharedDocs/A_Z_Glossar_DataAct_ENG/S/switching-charge.html): od 12.01.2027 zakaz opłat za zmianę dostawcy (art. 29 ust. 1).
  3. <span id="zrodlo-3"></span>DLA Piper, [„Cloud exit under the EU Data Act”](https://www.dlapiper.com/en/insights/publications/law-in-tech/2026/cloud-exit-under-the-eu-data-act), 7.07.2026: okresy wypowiedzenia, przejścia i odbioru danych.
  4. <span id="zrodlo-4"></span>Rada UE, [Progress report 15300/26 w sprawie CADA](https://data.consilium.europa.eu/doc/document/ST-15300-2026-INIT/en/pdf), 13.11.2026: tekst kompromisowy, 18 miesięcy, harmonogram.
  5. <span id="zrodlo-5"></span>Parlament Europejski, [Legislative Train: Cloud and AI development act](https://www.europarl.europa.eu/legislative-train/theme-a-new-plan-for-europe-s-sustainable-prosperity-and-competitiveness/file-cloud-and-ai-development-act), aktualizacja 20.11.2026: cztery poziomy „Union assurance scheme”.
  6. <span id="zrodlo-6"></span>Komisja Europejska, [„Sovereign cloud framework explained”](https://commission.europa.eu/news-and-media/news/sovereign-cloud-framework-explained-2026-06-01_en), 1.06.2026: osiem celów, 48 kryteriów, poziomy SEAL.
  7. <span id="zrodlo-7"></span>Synergy Research Group, [„European Cloud Providers' Local Market Share Now Holds Steady at 15%”](https://srgresearch.com/articles/european-cloud-providers-local-market-share-now-holds-steady-at-15), 24.07.2025: udział europejskich dostawców w rynku chmury.
  8. <span id="zrodlo-8"></span>Cabinet Office Japan, [„Japan's Second Artificial Intelligence Basic Plan”](https://www8.cao.go.jp/cstp/ai/ai_plan/aiplan_eng_20260714.pdf), 14.07.2026: „open AI sovereignty”, unikanie nadmiernej zależności.
  9. <span id="zrodlo-9"></span>Ministerstwo Cyfryzacji, [„Cyfrowa suwerenność, AI i bezpieczeństwo. Polska na Digital Summit w Berlinie”](https://www.gov.pl/web/cyfryzacja/cyfrowa-suwerennosc-ai-i-bezpieczenstwo-polska-na-digital-summit-w-berlinie), 2.11.2026.
  10. <span id="zrodlo-10"></span>The Astana Times, [„Kazakhstan's Data Center Ambitions Come Down to Power and Water”](https://astanatimes.com/2026/11/kazakhstans-data-center-ambitions-come-down-to-power-and-water/), 30.11.2026, oraz Kursiv, [wypowiedź ministra AI](https://kz.kursiv.media/en/2026-11-25/engk-yeri-ai-minister-says-trumps-remarks-wont-stall-kazakhstans-data-center-valley/), 25.11.2026.
  11. <span id="zrodlo-11"></span>SAKURA internet, [„MHI and SAKURA internet to form Strategic Alliance”](https://www.sakura.ad.jp/corporate/en/information/2026/11/18/1968226315/), 18.11.2026.
  12. <span id="zrodlo-12"></span>Digital Agency (Japonia), [pilotaż GENAI z krajowymi modelami](https://www.digital.go.jp/en/news/7eef939d-1c58-4229-b210-7b5adc9af590), lipiec 2026.
  13. <span id="zrodlo-13"></span>[Hugging Face, organizacja Qwen](https://huggingface.co/Qwen), odczyt 3.12.2026: licencje modeli Qwen3.8, brak repozytoriów Qwen4.
  14. <span id="zrodlo-14"></span>WilmerHale, [„US Government Restricts Remote Access to Advanced AI Chips”](https://www.wilmerhale.com/en/insights/client-alerts/20261117-us-government-restricts-remote-access-to-advanced-ai-chips-and-formally-rescinds-the-ai-diffusion-rule), 17.11.2026.
  15. <span id="zrodlo-15"></span>Al Jazeera, [„Microsoft hit by global outages: What happened and why?”](https://aljazeera.com/news/2026/11/13/microsoft-hit-by-global-outages-what-happened-and-why), 13.11.2026.
  16. <span id="zrodlo-16"></span>Rzeczpospolita, [„Będzie odwrót od Microsoftu? Rząd chce tzw. otwartego oprogramowania”](https://cyfrowa.rp.pl/oprogramowanie/art45485221-bedzie-odwrot-od-microsoftu-rzad-chce-tzw-otwartego-oprogramowania), 13.11.2026.
  17. <span id="zrodlo-17"></span>TechCrunch, [„Trump drops restrictions on Anthropic's Mythos and Fable models”](https://techcrunch.com/2026/06/30/trump-drops-restrictions-on-anthropics-mythos-and-fable-models/), 30.06.2026.
  18. <span id="zrodlo-18"></span>AWS, [uruchomienie AWS European Sovereign Cloud](https://press.aboutamazon.com/de/2026/1/aws-nimmt-die-aws-european-sovereign-cloud-in-betrieb-und-kuendigt-expansion-in-europa-an), 15.01.2026.
  19. <span id="zrodlo-19"></span>Malspark, [„Malicious GGUF models on Hugging Face”](https://malspark.com/blog/malicious-gguf-models-hugging-face/), 27.11.2026.
  20. <span id="zrodlo-20"></span>GovInsider, [„Sovereign AI is about owning the prompts, data and exit routes”](https://govinsider.asia/intl-en/article/video-sovereign-ai-is-about-owning-the-prompts-data-and-exit-routes), listopad 2026.
  21. <span id="zrodlo-21"></span>Euronews, [„Alibaba's AI push reaches deeper into Europe”](https://www.euronews.com/2026/09/23/alibabas-ai-push-reaches-deeper-into-europe-with-new-cloud-regions-and-data-centres), 23.09.2026.
  22. <span id="zrodlo-22"></span>Opara-Martins J., Sahandi R., Tian F., [„Critical analysis of vendor lock-in and its impact on cloud computing migration: a business perspective”](https://doi.org/10.1186/s13677-016-0054-z), Journal of Cloud Computing 5:4, 2016.
  23. <span id="zrodlo-23"></span>Farrell H., Newman A., [„Weaponized Interdependence”](https://doi.org/10.1162/isec_a_00351), International Security 44(1), 2019.
  24. <span id="zrodlo-24"></span>Hummel P., Braun M., Tretter M., Dabrock P., [„Data sovereignty: A review”](https://doi.org/10.1177/2053951720982012), Big Data & Society 8(1), 2021.
  25. <span id="zrodlo-25"></span>Chen L., Zaharia M., Zou J., [„How is ChatGPT's behavior changing over time?”](https://arxiv.org/abs/2307.09009), arXiv:2307.09009, 2023.
  26. <span id="zrodlo-26"></span>Wang S., Zhao Y., Hou X., Wang H., [„Large Language Model Supply Chain: A Research Agenda”](https://arxiv.org/abs/2404.12736), arXiv:2404.12736, 2024.
  27. <span id="zrodlo-27"></span>Kapoor S., Bommasani R. i in., [„On the Societal Impact of Open Foundation Models”](https://arxiv.org/abs/2403.07918), arXiv:2403.07918, 2024.
  28. <span id="zrodlo-28"></span>EPRS (T. Madiega), [„Digital sovereignty for Europe”](https://www.europarl.europa.eu/RegData/etudes/BRIE/2020/651992/EPRS_BRI(2020)651992_EN.pdf), PE 651.992, 2020.
  29. <span id="zrodlo-29"></span>[Bielik Summit 2026, agenda](https://bieliksummit.ai/agenda/), 26.11.2026.
  30. <span id="zrodlo-30"></span>Futurum, [„At Google Sovereign AI Summit, Frontier Models Test the Limits of Sovereignty”](https://futurumgroup.com/?p=99339), 30.11.2026.
  31. <span id="zrodlo-31"></span>DutchNews, [„Government turns to German cloud provider to cut US reliance”](https://www.dutchnews.nl/2026/04/government-turns-to-german-cloud-provider-to-cut-us-reliance/), 24.04.2026.
  32. <span id="zrodlo-32"></span>[Principles of Chaos Engineering](https://principlesofchaos.org/): definicja i zasady chaos engineeringu.
  33. <span id="zrodlo-33"></span>Netflix Technology Blog, [„The Netflix Simian Army”](https://netflixtechblog.com/the-netflix-simian-army-16e57fbab116), 2011: Chaos Monkey i pokrewne narzędzia.
---
