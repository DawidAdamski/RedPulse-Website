---
title: "Co się dzieje, gdy wpiszesz ls: od terminala do wywołań systemowych"
description: "Dwie najprostsze komendy w Linuksie, rozebrane piętro po piętrze: powłoka, wywołania systemowe, page cache, ext4 i XFS, LVM i dysk, blokady, SELinux, polkit i Tetragon. Plus to, dlaczego w katalogu z milionem plików lepiej nie robić ls -l."
pubDate: 2026-12-21
tags: [linux, bezpieczenstwo, systemy-plikow, devops]
draft: false
levels:
  - name: "Powierzchnia"
    audience: "Dla osoby, która decyduje o serwerach, ale nie loguje się na nie codziennie"
    body: |
      Wpisujesz `ls -l`, a potem `echo tekst > plik`. Dwie komendy, które każdy admin wpisuje setki razy dziennie. Pod spodem pracuje emulator terminala, powłoka, loader bibliotek, kilkadziesiąt wywołań systemowych, cache stron w pamięci, dziennik systemu plików, kolejki dysku i do trzech niezależnych mechanizmów, które pytają, czy w ogóle wolno.

      Tekst ma cztery poziomy i każdy schodzi niżej. Pierwszy mówi, co z tego wynika dla firmy. Drugi idzie przez terminal, powłokę i program `ls`. Trzeci zajmuje się zapisem: kiedy dane naprawdę są na dysku i co się dzieje, gdy dwa procesy piszą i czytają naraz. Czwarty to jądro i to, co pod nim: VFS, ext4 i XFS, LVM, partycje i dysk, blokady, kolejność sprawdzania uprawnień, SELinux, polkit i Tetragon. Każde pojęcie wyjaśniam przy pierwszym użyciu. Przykłady z mojego serwera i homelaba są w osobnych ramkach.

      <figure>
      <img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-naglowek.jpg" alt="Ilustracja: przekrój domu z klawiaturą zamiast dachu, mały biały robot z kartką schodzi po schodach obok kół zębatych i szafki, na dolnym piętrze czerwony dysk" loading="lazy">
      <figcaption>Jedna komenda, kilka pięter. Większość z nich widać dopiero przez strace.</figcaption>
      </figure>

      Każdy system Linux ma jądro: program, który jako jedyny ma bezpośredni dostęp do dysków, pamięci i innych urządzeń. Wszystkie pozostałe programy, także `ls`, same nie dotykają plików ani dysku. Proszą o to jądro, a taka prośba to wywołanie systemowe <a class="ref" href="#zrodlo-1">[1]</a> <a class="ref" href="#zrodlo-2">[2]</a>. Jądro za każdym razem robi to samo, po kolei: sprawdza, czy wolno, odczytuje katalog, a przy zapisie odkłada dane do pamięci i dopiero później zapisuje je na dysk. Każdy z tych kroków ma skutek, który widać w firmie, nawet bez znajomości terminala.

      **Najpierw jądro sprawdza, czy wolno.** Zaczyna od klasycznych praw właściciela, grupy i reszty. Dopiero gdy one pozwolą, pyta SELinux albo inny moduł bezpieczeństwa <a class="ref" href="#zrodlo-3">[3]</a>. SELinux najłatwiej porównać do metkownicy: każdy proces i każdy plik ma przyklejoną metkę, a polityka mówi, co proces z daną metką może zrobić z plikiem z inną metką <a class="ref" href="#zrodlo-4">[4]</a>. Na RHEL-u SELinux jest domyślnie włączony w trybie egzekwowania (enforcing) <a class="ref" href="#zrodlo-4">[4]</a>, na Fedorze też: u mnie `getenforce` zwraca `Enforcing`. Czasem trzeba go na chwilę przełączyć na permissive, np. przy migracji serwera. Wtedy polityka niczego nie blokuje, tylko zapisuje w logu to, co by zablokowała <a class="ref" href="#zrodlo-5">[5]</a>. Zanim wrócisz do enforcing, sprawdź metki plików, bo źle oznaczone pliki to według manuala SELinux częste źródło problemów <a class="ref" href="#zrodlo-5">[5]</a>. Pojedyncze katalogi poprawisz przez `restorecon` <a class="ref" href="#zrodlo-6">[6]</a>, a cały system przy restarcie, po utworzeniu pliku `/.autorelabel` <a class="ref" href="#zrodlo-5">[5]</a>. Kto wyłącza SELinux na stałe „bo przeszkadzał”, zdejmuje drugą warstwę ochrony ze wszystkich usług na serwerze.

      **Potem jądro czyta katalog.** Przy kilkudziesięciu plikach tego nie widać. Katalog z setkami tysięcy plików (logi, miniaturki, kolejki maili) potrafi zamienić zwykłe `ls -l` w minutę mielenia dysku albo sieci, bo dla każdego pliku jądro osobno odczytuje jego metadane, czyli dane o pliku: właściciela, prawa, rozmiar, daty. U mnie `ls -l` w katalogu ze 100 tys. plików robi ponad 300 tys. wywołań systemowych i trwa 14 razy dłużej niż samo `ls`, a to lokalny dysk. Na udziale sieciowym każdy plik może oznaczać osobne zapytanie do serwera <a class="ref" href="#zrodlo-7">[7]</a>. Zwykle to skutek projektu, w którym wszystko ląduje w jednym katalogu, i taniej to poprawić w aplikacji (podkatalogi według daty albo prefiksu) niż potem gasić.

      **Przy zapisie „zapisane” nie znaczy „na dysku”.** Gdy program zapisze plik i dostanie od jądra potwierdzenie, dane zwykle leżą jeszcze w pamięci RAM. Na dysk trafią po kilku, kilkudziesięciu sekundach. Według strony man `write(2)` udany `write()` niczego nie gwarantuje co do zapisu na dysk <a class="ref" href="#zrodlo-8">[8]</a>, a `close(2)` zastrzega to samo dla `close()` <a class="ref" href="#zrodlo-9">[9]</a>. Domyślnie jądro zapisuje „brudne”, czyli zmienione, a jeszcze niezapisane dane starsze niż 30 sekund, a sprawdza to co 5 sekund <a class="ref" href="#zrodlo-10">[10]</a>. Zanik prądu w tym oknie to utracone dane. Bazy danych i porządne aplikacje wymuszają zapis osobnym wywołaniem `fsync()`. Skrypt, który kopiuje plik i od razu odpina dysk, już niekoniecznie.

      **Na samym dole jest dysk, a jego układ wybierasz raz.** System plików, czyli sposób, w jaki pliki i katalogi są ułożone na dysku, oraz podział dysku na partycje ustala się przy instalacji serwera. Potem trudno je zmienić. XFS, domyślny system plików Fedory Server <a class="ref" href="#zrodlo-11">[11]</a>, da się powiększyć w locie. Zmniejszyć się go praktycznie nie da: jest tylko eksperymentalne oddanie wolnego miejsca z końca <a class="ref" href="#zrodlo-12">[12]</a>. ext4 da się zmniejszyć, ale po odmontowaniu <a class="ref" href="#zrodlo-13">[13]</a>. LVM, warstwa, która skleja dyski i partycje w elastyczne woluminy, pozwala dokładać miejsce bez przestawiania partycji <a class="ref" href="#zrodlo-14">[14]</a>. Jeśli serwer ma kiedyś oddać miejsce innej usłudze, zaplanuj to przy instalacji.

      Dwa narzędzia ze wstępu stoją obok tej ścieżki, a klienci pytają o nie często. **Polkit** decyduje, czy zwykły użytkownik może poprosić usługę systemową o coś uprzywilejowanego, np. zamontowanie pendrive’a <a class="ref" href="#zrodlo-15">[15]</a>. Przy samym `ls` i zapisie pliku nie bierze udziału. **Tetragon** obserwuje jądro i reaguje: widzi, kto otwiera `/etc/shadow`, i potrafi taki proces zatrzymać <a class="ref" href="#zrodlo-16">[16]</a>. Oba opisuję na poziomie 4.
  - name: "Nurkowanie"
    audience: "Dla osoby technicznej w firmie, która zna terminal, ale nie zagląda do jądra"
    body: |
      <figure>
      <a class="fig-zoom" href="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-warstwy.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-warstwy.svg" alt="Schemat: pięć warstw od klawiatury do dysku. Terminal i pty, powłoka bash, program ls albo builtin echo, wywołania systemowe, jądro z VFS, systemem plików i warstwą blokową" loading="lazy"></a>
      <figcaption>Obie komendy przechodzą przez te same piętra, a różnią się tym, co robią na każdym z nich.</figcaption>
      </figure>

      ### Terminal i powłoka

      <aside class="ramka ramka-pojecie">
      <p class="ramka-tytul">Pojęcie: przestrzeń użytkownika i jądro</p>

      Procesor ma co najmniej dwa tryby pracy. W trybie jądra wolno wszystko: dotykać sprzętu, całej pamięci, tablic procesów. W nim działa tylko jądro. Zwykłe programy, czyli emulator terminala, bash i `ls`, działają w przestrzeni użytkownika: każdy we własnym kawałku pamięci, bez dostępu do sprzętu i do pamięci innych procesów <a class="ref" href="#zrodlo-17">[17]</a>.

      Program przechodzi na stronę jądra wyłącznie przez wywołanie systemowe. Zwykle nie robi tego sam, tylko przez funkcję z biblioteki C, która przełącza procesor w tryb jądra, a po wykonaniu wraca <a class="ref" href="#zrodlo-1">[1]</a>. `strace` pokazuje właśnie te przejścia. W tym rozdziale przy każdym kroku zaznaczam, po której stronie się dzieje.

      </aside>

      <figure>
      <a class="fig-zoom" href="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/interaktywne/terminal.html" target="_blank" rel="noopener" title="Otwórz interaktywnie (przybliżanie)"><img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-terminal.svg" alt="Diagram sekwencji: od wpisania ls -l do wyniku na ekranie. Programy w przestrzeni użytkownika to emulator terminala, bash i ls, a pseudoterminal oraz jądro z procesami i plikami są po stronie jądra. Emulator pisze do strony master pseudoterminala, bash czyta ze strony slave, robi clone, jądro uruchamia ls przez execve, ls woła getdents64 i statx, pisze wynik na deskryptor 1, emulator czyta go ze strony master i rysuje znaki, a bash dostaje z wait informację, że ls skończył" loading="lazy"></a>
      <figcaption>Niebieskie są programy w przestrzeni użytkownika, zielone części jądra. Na zieloną stronę program przechodzi wyłącznie przez wywołania systemowe.</figcaption>
      </figure>

      **Klawisz trafia do emulatora (przestrzeń użytkownika).** GNOME Terminal, Konsole czy tmux to programy jak każdy inny. Dostają zdarzenie z klawiatury i zapisują znak do pseudoterminala.

      **Pseudoterminal przekazuje znaki dalej (jądro).** Dawniej terminal był osobnym urządzeniem podłączonym kablem. Pseudoterminal to jego programowa wersja w jądrze: para wirtualnych urządzeń znakowych, master i slave. Co emulator zapisze po stronie master, program po stronie slave odczyta tak, jakby ktoś pisał na zwykłym terminalu <a class="ref" href="#zrodlo-18">[18]</a>. Po drodze pracuje warstwa terminala w jądrze. Domyślnie działa w trybie kanonicznym i oddaje dane programowi dopiero po całej linii, zakończonej Enterem. Program może ten tryb wyłączyć i dostawać każdy znak od razu <a class="ref" href="#zrodlo-19">[19]</a>. Ta sama warstwa zamienia Ctrl+C na sygnał `SIGINT` dla procesów na pierwszym planie, zanim bash w ogóle zobaczy ten znak <a class="ref" href="#zrodlo-18">[18]</a> <a class="ref" href="#zrodlo-19">[19]</a>. Dlatego Ctrl+C przerywa `ls` nawet wtedy, gdy `ls` nie czyta klawiatury.

      **Bash czyta i rozkłada linię (przestrzeń użytkownika).** Interaktywny bash czyta wejście przez bibliotekę readline. Stąd edycja linii, historia i skróty takie jak w emacsie <a class="ref" href="#zrodlo-20">[20]</a>. Po Enterze bash dzieli linię na słowa i dopiero potem rozwija zmienne i gwiazdki <a class="ref" href="#zrodlo-20">[20]</a>. Gwiazdka w `ls *` nie dociera więc do `ls`. Program dostaje gotową listę nazw, co w katalogu z milionem plików kończy się źle (o tym niżej).

      **Bash szuka polecenia (przestrzeń użytkownika).** Zanim zacznie szukać, podmienia aliasy, czyli skróty zdefiniowane przez użytkownika albo dystrybucję <a class="ref" href="#zrodlo-20">[20]</a>. Potem kolejność jest ustalona: najpierw funkcje powłoki, potem polecenia wbudowane w samego basha (builtiny), na końcu katalogi z `$PATH`. Znalezione ścieżki bash zapamiętuje w tablicy haszującej, żeby nie przeszukiwać `$PATH` za każdym razem <a class="ref" href="#zrodlo-21">[21]</a>. Sprawdzisz to jednym poleceniem: `type echo ls`. Na wielu dystrybucjach `ls` okaże się aliasem z `--color=auto`, co za chwilę ma znaczenie.

      **Tu dwie komendy ze wstępu się rozchodzą.**

      - `echo` to builtin basha <a class="ref" href="#zrodlo-20">[20]</a>. Powłoka sama wywołuje `write()` i to jedyne przejście do jądra. Nowego procesu nie ma.
      - `ls` to osobny program z pakietu coreutils, zwykle `/usr/bin/ls`. Bash prosi jądro o nowy proces przez `fork()` (w glibc od wersji 2.3.3 to tak naprawdę `clone()` <a class="ref" href="#zrodlo-22">[22]</a>). Powstaje kopia basha, proces potomny. Ten woła `execve()`, a jądro zastępuje w nim kod basha kodem `ls` <a class="ref" href="#zrodlo-23">[23]</a>. Bash w tym czasie czeka, aż polecenie się skończy <a class="ref" href="#zrodlo-20">[20]</a>.

      **Przekierowanie robi powłoka, zanim polecenie ruszy (przestrzeń użytkownika, przez jądro).** Każdy otwarty plik proces widzi jako deskryptor, czyli mały numer, indeks w tablicy otwartych plików tego procesu <a class="ref" href="#zrodlo-24">[24]</a>. Numer 0 to standardowe wejście, 1 standardowe wyjście, 2 wyjście błędów. `> plik` tworzy plik, gdy go nie ma, a gdy istnieje, obcina go do zera <a class="ref" href="#zrodlo-25">[25]</a>. Technicznie to `openat()` z flagami `O_WRONLY|O_CREAT|O_TRUNC`, a potem `dup2()`, które podpina nowy deskryptor pod numer 1 <a class="ref" href="#zrodlo-26">[26]</a>. Dla `ls > plik` dzieje się to w procesie potomnym przed `execve()`. Deskryptory domyślnie przeżywają `execve()` <a class="ref" href="#zrodlo-23">[23]</a>, więc `ls` pisze do pliku i nie ma pojęcia, że to nie terminal.

      **Wynik wraca tą samą drogą.** `ls` pisze na deskryptor 1, czyli na stronę slave pseudoterminala (jądro). Emulator odczytuje to ze strony master <a class="ref" href="#zrodlo-18">[18]</a> i rysuje znaki na ekranie (przestrzeń użytkownika). Gdy `ls` się kończy, jądro budzi czekającego basha, a ten wyświetla nowy znak zachęty.

      ### Co robi ls

      Kod `ls` w coreutils otwiera katalog przez `opendir()` i czyta wpisy przez `readdir()` <a class="ref" href="#zrodlo-27">[27]</a>. To funkcje biblioteki C, działają w przestrzeni użytkownika. Do jądra schodzą przez wywołania systemowe, a te widać w `strace`. Tak wygląda `strace ls -l` na moim serwerze (Fedora 45, coreutils 9.11), skrócone:

      ```
      execve("/usr/bin/ls", ["ls", "-l"], ...) = 0
      openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3
      openat(AT_FDCWD, "/lib64/libselinux.so.1", O_RDONLY|O_CLOEXEC) = 3
      openat(AT_FDCWD, "/lib64/libcap.so.2", O_RDONLY|O_CLOEXEC) = 3
      openat(AT_FDCWD, "/lib64/libc.so.6", O_RDONLY|O_CLOEXEC) = 3
      ...
      statfs("/sys/fs/selinux", {f_type=SELINUX_MAGIC, ...}) = 0
      ...
      getdents64(3, ...)       wpisy katalogu porcjami, aż wróci 0
      statx(...)               osobno dla każdego pliku
      lgetxattr(...)           i atrybuty rozszerzone każdego pliku
      write(1, ...)
      exit_group(0)
      ```

      Ponad połowa wywołań to start programu. Zanim ruszy kod `ls`, loader (`ld.so`) znajduje i ładuje biblioteki współdzielone, których program potrzebuje <a class="ref" href="#zrodlo-28">[28]</a>: czyta `/etc/ld.so.cache` i mapuje biblioteki do pamięci przez `mmap`. `ls` linkuje się z `libselinux`, więc zaraz po starcie sprawdza, czy SELinux jest w systemie. `strace -c ls -l` w katalogu z jednym plikiem naliczył u mnie około 130 wywołań, z czego 22 to `mmap`. Liczba zależy od maszyny, więc traktuj ją jako rząd wielkości.

      Dla przekierowania zobaczysz to, o czym pisałem wyżej. Przy `echo`, które działa w samej powłoce, bash otwiera plik, odkłada stary stdout na bok pod deskryptor 10, podpina plik pod 1, pisze i przywraca stary stdout (wynik `strace` z mojego serwera, skrócony):

      ```
      openat(AT_FDCWD, "plik", O_WRONLY|O_CREAT|O_TRUNC, 0666) = 3
      fcntl(1, F_DUPFD, 10)             = 10
      dup2(3, 1)                        = 1
      close(3)                          = 0
      write(1, "tekst\n", 6)            = 6
      dup2(10, 1)                       = 1
      close(10)                         = 0
      ```

      `getdents64()` wczytuje do bufora od razu wiele wpisów katalogu i od Linuksa 2.4 podaje też typ pliku w polu `d_type` <a class="ref" href="#zrodlo-29">[29]</a>.

      <aside class="ramka ramka-ciekawostka">
      <p class="ramka-tytul">Ciekawostka</p>

      Strona man `getdents64()` zaczyna się od zdania „These are not the interfaces you are interested in”. Fani „Gwiezdnych wojen” usłyszą tu znajomy cytat, a sens jest prosty: używaj `readdir()` z biblioteki C, a nie wywołania systemowego wprost <a class="ref" href="#zrodlo-29">[29]</a>.

      </aside>

      Metadane `ls` pobiera przez `statx()`, wywołanie z Linuksa 4.11 <a class="ref" href="#zrodlo-30">[30]</a>. Stary `stat()` pochodzi z pierwszej wersji Uniksa z 1971 roku i zawsze zwraca komplet pól, nawet gdy program potrzebuje jednego, co bywa drogie <a class="ref" href="#zrodlo-31">[31]</a>. `statx()` dostaje maskę i `ls` prosi tylko o to, czego potrzebuje. Gdy w ogóle musi pytać, prosi co najmniej o typ i prawa, a dla `-l` też o liczbę dowiązań, rozmiar, czas, właściciela i grupę <a class="ref" href="#zrodlo-27">[27]</a>.

      Atrybuty rozszerzone (xattr), które `ls -l` też czyta, to dodatkowe pary nazwa i wartość przypięte na stałe do pliku <a class="ref" href="#zrodlo-32">[32]</a>. W jednym z nich, `security.selinux`, SELinux trzyma metkę pliku <a class="ref" href="#zrodlo-32">[32]</a> <a class="ref" href="#zrodlo-5">[5]</a>.

      <aside class="ramka ramka-ciekawostka">
      <p class="ramka-tytul">Ciekawostka</p>

      Do samego `stat` na pliku nie potrzebujesz żadnych praw do tego pliku. Potrzebujesz prawa przeszukiwania (`x`) na każdym katalogu w ścieżce <a class="ref" href="#zrodlo-30">[30]</a>.

      </aside>

      ### Dlaczego w katalogu z milionem plików nie robisz ls -l

      W dużym katalogu `ls -l` płaci w tej samej kolejności, w jakiej pracuje: jądro czyta katalog, `ls` sortuje nazwy, a potem pyta jądro o metadane każdego pliku. Zanim to wszystko ruszy, swoje może zepsuć powłoka.

      **Odczyt katalogu (jądro, system plików).** Najpierw dwa pojęcia. Każdy plik ma i-węzeł (inode), strukturę z metadanymi: typem, właścicielem, prawami, rozmiarem, datami i informacją, gdzie leżą dane <a class="ref" href="#zrodlo-33">[33]</a>. Nazwy w i-węźle nie ma. Katalog to osobna lista wpisów „nazwa i numer i-węzła”. `getdents64()` oddaje te wpisy porcjami, a to, ile kosztuje, zależy od tego, jak system plików trzyma katalog.

      ext4 ma indeks katalogów (htree), drzewo po haszach nazw <a class="ref" href="#zrodlo-34">[34]</a>. XFS zmienia format w miarę wzrostu katalogu. Mały katalog mieści się w samym i-węźle, potem dostaje jeden blok poza i-węzłem, potem bloki z osobnym indeksem (leaf, node), a gdy mapa bloków nie mieści się już w i-węźle, B+drzewo <a class="ref" href="#zrodlo-35">[35]</a>. W obu przypadkach drzewo pozwala znaleźć jedną nazwę bez czytania całego katalogu, czyli przyspiesza `open` albo `stat` konkretnego pliku. Pełny listing i tak musi przeczytać wszystkie wpisy.

      **Sortowanie (przestrzeń użytkownika).** Domyślnie `ls` sortuje alfabetycznie <a class="ref" href="#zrodlo-36">[36]</a>. Żeby posortować, musi najpierw wczytać wszystkie nazwy do pamięci. Na terminalu układa je jeszcze w kolumny, a do tego też potrzebuje wszystkich nazw, bo musi znać ich szerokości. Zanim zobaczysz pierwszą linię, `ls` przeczyta cały katalog. Kod coreutils ma jeden wąski wyjątek: jedna nazwa na linię, bez sortowania, bez `-s` i bez `-R`. Wtedy `ls` wypisuje każdą nazwę od razu i zużywa stałą ilość pamięci, a komentarz w kodzie wymienia jako powód katalogi z „wieloma (milionami)” wpisów <a class="ref" href="#zrodlo-27">[27]</a>. W praktyce to `ls -1U`. Samo `ls -f` (czyli `-a -U` <a class="ref" href="#zrodlo-36">[36]</a>) na terminalu dalej robi kolumny.

      **Metadane każdego pliku (jądro).** To najdroższy krok. `-l`, sortowanie po czasie (`-t`), po rozmiarze (`-S`) i `-s` wymagają `statx()` na każdym wpisie <a class="ref" href="#zrodlo-27">[27]</a>. Milion plików to milion wywołań systemowych i odczyt miliona i-węzłów, często rozrzuconych po dysku. Kolory i `-F` wyglądają na tanie, ale nie są. `-F` musi wiedzieć, czy zwykły plik jest wykonywalny, więc robi `statx` na każdym zwykłym pliku. Kolory robią to samo, gdy kolorują pliki wykonywalne albo z bitami setuid i setgid <a class="ref" href="#zrodlo-27">[27]</a>, a tak jest w domyślnej konfiguracji `dircolors`, także na Fedorze. Za darmo przychodzi tylko sam typ pliku, w polu `d_type` razem z wpisami z `getdents64()`. Tanie są więc opcje, które potrzebują wyłącznie typu: `-p` i `--file-type` <a class="ref" href="#zrodlo-27">[27]</a> <a class="ref" href="#zrodlo-36">[36]</a>. `d_type` w pełni obsługuje tylko część systemów plików (m.in. ext4 i Btrfs), na pozostałych program musi się liczyć z wartością „nieznany” i wtedy robi `stat` <a class="ref" href="#zrodlo-29">[29]</a>. XFS w obecnym formacie zapisuje typ pliku w katalogu zawsze: przy sumach kontrolnych metadanych (domyślnych) opcji `ftype` nie da się wyłączyć <a class="ref" href="#zrodlo-37">[37]</a>.

      Na NFS, czyli sieciowym systemie plików, każdy `stat` może oznaczać zapytanie do serwera. Klient NFS ma dwa sposoby czytania katalogu: `READDIR` zwraca same wpisy, a `READDIRPLUS` od razu z atrybutami każdego pliku. Domyślnie wybiera między nimi heurystyką: patrzy, jak często proces korzysta z dodatkowych atrybutów <a class="ref" href="#zrodlo-7">[7]</a>. Opcja montowania `rdirplus=force` wymusza `READDIRPLUS` zawsze, a `nordirplus` go wyłącza. Manual dodaje, że część aplikacji działa lepiej, gdy klient używa tylko `READDIR` <a class="ref" href="#zrodlo-7">[7]</a>.

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">Z mojego serwera: 100 tys. plików na XFS</p>

      Zmierzyłem te kroki na swoim serwerze (Fedora 45, XFS): katalog ze 100 tys. pustych plików, dane w pamięci podręcznej (page cache, opisany na poziomie 3), wyjście przekierowane do `/dev/null`, mediana z pięciu przebiegów, domyślne kolory z `dircolors`. Czasy są na wykresie niżej. `ls --color=always` zrobił 100 tys. wywołań `statx`, tyle samo co `ls -l`, i trwał ok. 6 razy dłużej niż samo `ls`. `ls -F` wyszło podobnie: 0,124 s. Za pierwszym razem mierzyłem przez ssh bez terminala. `ls` uznał wtedy terminal za nieznany i w ogóle nie kolorował, więc kolory wyszły za darmo. Ten błąd wyłapała weryfikacja tekstu.

      Pamięć: `ls` zużył ok. 27 MB, a `ls -f` ok. 2,2 MB, bo przy wyjściu do `/dev/null` pisał jedną nazwę na linię i trafił w wąski przypadek strumieniowy z kodu coreutils.

      `strace -c ls -l` w tym katalogu: 100 001 wywołań `statx`, 99 wywołań `getdents64` i ponad 301 tys. wywołań systemowych łącznie. Trzy na każdy plik, bo poza `statx` `ls -l` czyta też atrybuty rozszerzone. To z nich bierze się kropka po prawach (`-rw-r--r--.`): manual coreutils wyjaśnia, że oznacza ona plik z kontekstem bezpieczeństwa i bez innej alternatywnej metody dostępu, a `+` np. listę ACL <a class="ref" href="#zrodlo-38">[38]</a>. `xfs_info` pokazuje u mnie `ftype=1`, więc sam typ pliku `ls` dostaje bez `stat`.

      </aside>

      <figure>
      <a class="fig-zoom" href="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-ls-czas.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-ls-czas.svg" alt="Wykres słupkowy czasu wykonania w katalogu ze 100 tys. plików na XFS: ls -f 0,012 s, ls 0,024 s, ls --color=always 0,149 s, ls -l 0,343 s" loading="lazy"></a>
      <figcaption>Sortowanie prawie nic nie kosztuje. Czas zjada <code>statx</code> na każdym pliku: przy kolorach, bo <code>ls</code> sprawdza, czy plik jest wykonywalny, a jeszcze bardziej przy <code>-l</code>.</figcaption>
      </figure>

      Wszystko to na lokalnym dysku i z danymi w cache. Na zimnym cache albo na NFS każdy `statx` może czekać na dysk albo na sieć.

      **Gwiazdka (powłoka, zanim `ls` ruszy).** `ls *` albo `rm *` psuje się wcześniej, jeszcze w bashu. Gwiazdkę rozwija powłoka, więc setki tysięcy nazw trafiają do argumentów `execve()`. Jądro ma limit łącznego rozmiaru argumentów i środowiska (na typowej architekturze jedna czwarta limitu stosu) i zwraca błąd `E2BIG`, czyli „Argument list too long” <a class="ref" href="#zrodlo-23">[23]</a>.

      **Tworzenie plików (jądro, system plików).** Masa plików kosztuje też przy zapisie. ext4 przy `mkfs` tworzy jeden i-węzeł na ustaloną liczbę bajtów i tej proporcji później nie zmienisz <a class="ref" href="#zrodlo-39">[39]</a>. Miliony małych plików potrafią zużyć wszystkie i-węzły, gdy na dysku zostało jeszcze sporo miejsca. Utworzenie pliku kończy się wtedy błędem `ENOSPC` <a class="ref" href="#zrodlo-24">[24]</a>, tym samym co przy pełnym dysku, a `df -h` pokazuje wolne gigabajty. Sprawdzisz to przez `df -i`. XFS przydziela i-węzły dynamicznie, w paczkach po 64, i ogranicza je tylko procentem miejsca ustalonym przy `mkfs` (`maxpct`) <a class="ref" href="#zrodlo-35">[35]</a> <a class="ref" href="#zrodlo-37">[37]</a>. U mnie `df -i` pokazuje 195 mln możliwych i-węzłów, z czego zajętych jest 692 tys.

      Co robić zamiast `ls -l` i gwiazdki:

      - `ls -1U | head`, żeby zobaczyć cokolwiek bez czekania na cały katalog,
      - `find katalog -maxdepth 1 -name '*.log'` do filtrowania bez gwiazdki w powłoce <a class="ref" href="#zrodlo-40">[40]</a>,
      - `find ... -exec polecenie {} +` zamiast `polecenie *`, bo `find` sam dzieli listę na porcje, które mieszczą się w limicie <a class="ref" href="#zrodlo-40">[40]</a>,
      - w aplikacji: podkatalogi według daty albo prefiksu, zanim katalog urośnie.

      ### Jak to zobaczyć samemu

      - `strace ls` pokazuje wszystkie wywołania systemowe, `strace -c ls` je zlicza, a `strace -e trace=%file ls` zostawia tylko te z nazwą pliku <a class="ref" href="#zrodlo-41">[41]</a>.
      - `strace -f -e trace=openat,fcntl,dup2,close,write bash -c 'echo tekst > plik'` pokazuje przekierowanie (`-f` śledzi też procesy potomne) <a class="ref" href="#zrodlo-41">[41]</a>.
      - `ltrace -c ls` pokazuje to samo piętro wyżej: wywołania funkcji z biblioteki zamiast wywołań systemowych. U mnie na Fedorze 45 widać w nim m.in. `readdir`, `strcoll` przy sortowaniu i `malloc`.
  - name: "Głębia"
    audience: "Dla administratora i programisty, który pisze rzeczy, które zapisują pliki"
    body: |
      ### Zapis jest asynchroniczny

      `echo tekst > plik` kończy się wywołaniem `write()`. Jądro kopiuje bajty do cache stron (page cache), czyli części pamięci RAM, w której trzyma kopie fragmentów plików. Zmienioną stronę oznacza jako brudną i od razu wraca do programu <a class="ref" href="#zrodlo-42">[42]</a>. Na dysk zapisują ją później wątki jądra nazywane flusherami. Kiedy, decydują cztery parametry z `/proc/sys/vm` <a class="ref" href="#zrodlo-43">[43]</a>:

      - `dirty_writeback_centisecs`: co ile flusher się budzi, domyślnie 5 s,
      - `dirty_expire_centisecs`: po jakim czasie brudne dane są „za stare” i idą na dysk, domyślnie 30 s,
      - `dirty_background_ratio`: od jakiego odsetka brudnej pamięci flusher zaczyna pisać w tle, domyślnie 10%,
      - `dirty_ratio`: od jakiego odsetka proces, który generuje zapisy, sam musi pisać na dysk, domyślnie 20%.

      <figure>
      <a class="fig-zoom" href="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/interaktywne/zapis.html" target="_blank" rel="noopener" title="Otwórz interaktywnie (przybliżanie)"><img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-zapis-async.svg" alt="Diagram sekwencji zapisu asynchronicznego. Proces woła write, jądro kopiuje bajty do page cache, oznacza stronę jako brudną i od razu zwraca 6. Flusher co 5 sekund sprawdza brudne strony starsze niż 30 sekund i zapisuje je na dysk w tle. Gdy proces woła fsync, jądro zapisuje dane od razu i wraca dopiero po potwierdzeniu z dysku" loading="lazy"></a>
      <figcaption><code>write()</code> wraca, gdy dane są w RAM. Na dysk trafiają przy najbliższym przebiegu flushera albo od razu, gdy proces zawoła <code>fsync()</code>.</figcaption>
      </figure>

      Wartości domyślne są w kodzie jądra <a class="ref" href="#zrodlo-10">[10]</a>, dystrybucja może je nadpisać. Sprawdzisz przez `sysctl vm.dirty_expire_centisecs`, a ile brudnych danych czeka teraz, przez `grep -E 'Dirty|Writeback' /proc/meminfo`.

      Jak dać pewność, że dane są na dysku:

      - `fsync(fd)` przepycha dane i metadane pliku na urządzenie i czeka, aż ono potwierdzi zapis. `fdatasync()` pomija metadane, które nie są potrzebne do odczytu danych <a class="ref" href="#zrodlo-44">[44]</a>.
      - `O_SYNC` przy otwieraniu działa tak, jakby po każdym `write()` szedł `fsync()`, a `O_DSYNC` jak `fdatasync()` <a class="ref" href="#zrodlo-24">[24]</a>.
      - `O_DIRECT` omija cache stron, ale sam w sobie nie daje gwarancji trwałości. Do tego potrzebny jest jeszcze `O_SYNC` <a class="ref" href="#zrodlo-24">[24]</a>.
      - `sync_file_range()` dokumentacja nazywa „extremely dangerous”, bo nie zapisuje metadanych i po awarii nie daje żadnych gwarancji <a class="ref" href="#zrodlo-45">[45]</a>.

      `fsync()` pliku nie gwarantuje też, że na dysku jest wpis w katalogu, który na ten plik wskazuje. Do tego trzeba osobnego `fsync()` na deskryptorze katalogu <a class="ref" href="#zrodlo-44">[44]</a>. Nowy plik po awarii może więc mieć poprawną treść i nie istnieć: dane są na dysku, ale katalog nic o nich nie wie. Jak temu zapobiec, piszę niżej, przy bezpiecznym zapisie.

      Błędy zapisu też przychodzą z opóźnieniem. Od Linuksa 4.13 błąd, który wystąpił przy zapisie w tle, może zgłosić kolejny `write()`, a na pewno zgłosi go następny `fsync()` <a class="ref" href="#zrodlo-8">[8]</a>. Program, który nigdy nie woła `fsync()`, może się o nim nie dowiedzieć.

      Prawdziwie asynchroniczne API to `io_uring`: program wkłada żądania do kolejki zgłoszeń, a jądro odkłada wyniki do kolejki zakończeń. Obie leżą w pamięci współdzielonej z jądrem <a class="ref" href="#zrodlo-46">[46]</a>. Zasada jest ta sama co przy `echo`: zakończona operacja nie oznacza zapisu na nośniku, dopóki o to nie poprosisz.

      ### Lekcja z 2009 roku: ext4 i pliki po zero bajtów

      W marcu 2009 użytkownicy Ubuntu z ext4 zgłaszali, że po awarii prawie każdy plik zapisany w poprzedniej sesji ma zero bajtów. Opisał to Jonathan Corbet <a class="ref" href="#zrodlo-47">[47]</a>, jeden z dwóch pierwszych redaktorów LWN.net, serwisu o rozwoju jądra, dziś jego redaktor wykonawczy <a class="ref" href="#zrodlo-48">[48]</a> i opiekun dokumentacji jądra Linux <a class="ref" href="#zrodlo-49">[49]</a>.

      Żeby zrozumieć mechanizm, potrzebne są dwa pojęcia. Dziennik (journal) to obszar dysku, do którego system plików najpierw zapisuje opis zmian w metadanych, a potem dopiero wprowadza je na miejsce. Po awarii odtwarza z dziennika to, co zdążył zatwierdzić <a class="ref" href="#zrodlo-50">[50]</a>. ext3 zatwierdzał dziennik co pięć sekund, a w domyślnym trybie przed zatwierdzeniem metadanych wypychał na dysk zmienione dane <a class="ref" href="#zrodlo-47">[47]</a>. Opóźniona alokacja to z kolei odkładanie decyzji, w którym miejscu dysku zapisać dane, tak długo, jak się da <a class="ref" href="#zrodlo-47">[47]</a>. ext4 jej używa i dlatego nie może zapisać danych przy zatwierdzaniu dziennika: dla nich nie ma jeszcze przydzielonych bloków. Czekają na flushera, a to z domyślnymi ustawieniami może potrwać około minuty <a class="ref" href="#zrodlo-47">[47]</a>.

      Teraz popularny wtedy wzorzec zapisu konfiguracji, bez `fsync()`:

      1. Aplikacja zapisuje nową treść do `config.tmp`. Dane leżą w RAM, bloki na dysku nie są przydzielone.
      2. Aplikacja robi `rename("config.tmp", "config")`. To zmiana metadanych, więc trafia do dziennika przy najbliższym zatwierdzeniu, po kilku sekundach.
      3. Przed upływem minuty przychodzi awaria. Po restarcie dziennik mówi: `config` to nowy plik. Danych tego pliku na dysku nie ma, bo nikt ich nie zdążył zapisać. Zostaje plik o zerowej długości, a stara wersja już zniknęła.

      Corbet przypomniał wtedy, że aplikacje, które chcą mieć pewność zapisu, mają od tego `fsync()` i `fdatasync()` <a class="ref" href="#zrodlo-47">[47]</a>. Na jądro 2.6.30 przygotowano i tak obejścia: wymuszenie przydziału bloków przy zamknięciu obciętego pliku i przy `rename()` na istniejący plik <a class="ref" href="#zrodlo-47">[47]</a>. Dziś to opcja montowania `auto_da_alloc`, która łapie oba wzorce: podmianę pliku przez `rename()` i przez obcięcie do zera <a class="ref" href="#zrodlo-51">[51]</a>.

      XFS ma tylko połowę tego obejścia. Gdy plik był obcięty, przy ostatnim `close()` XFS od razu zaczyna zapisywać jego dane. Komentarz w kodzie nazywa to próbą walki z „notorious NULL files problem” i zaznacza, że ma to tylko skrócić okno, w którym dane mogą zginąć <a class="ref" href="#zrodlo-52">[52]</a>. Podobnego obejścia dla `rename()` w kodzie XFS nie znalazłem. Na serwerze z XFS jedyną gwarancją jest więc zapis z `fsync()`.

      ### Bezpieczny zapis pliku

      <figure>
      <a class="fig-zoom" href="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-bezpieczny-zapis.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-bezpieczny-zapis.svg" alt="Schemat: po lewej zapis przez przekierowanie, które najpierw obcina plik do zera i zostawia okno z pustym plikiem. Po prawej bezpieczny wzorzec: plik tymczasowy, write, fsync pliku, rename, fsync katalogu" loading="lazy"></a>
      <figcaption>Przekierowanie <code>&gt;</code> zostawia okno, w którym plik jest pusty. Wzorzec z rename go nie ma.</figcaption>
      </figure>

      Bezpieczny zapis pliku, który ktoś może czytać, wygląda tak:

      1. zapisz treść do pliku tymczasowego w tym samym katalogu,
      2. `fsync()` na pliku tymczasowym, żeby dane były na dysku,
      3. `rename()` na docelową nazwę,
      4. `fsync()` na katalogu, żeby na dysku był też nowy wpis w katalogu.

      `rename()` podmienia plik atomowo: nie ma chwili, w której inny proces nie znajdzie docelowej nazwy <a class="ref" href="#zrodlo-53">[53]</a>. Krok 4 załatwia problem pliku, który ma treść, a nie istnieje <a class="ref" href="#zrodlo-44">[44]</a>. Ta lista to złożenie gwarancji z `rename(2)` i `fsync(2)`, żadna z tych stron nie podaje jej jako gotowego przepisu.

      W Pythonie to kilkanaście linii. `os.fsync()` woła systemowe `fsync()`, a `os.replace()` robi atomową podmianę, bo tego wymaga POSIX <a class="ref" href="#zrodlo-54">[54]</a>:

      ```python
      import os

      def zapisz_bezpiecznie(sciezka, dane: bytes):
          katalog = os.path.dirname(os.path.abspath(sciezka))
          tmp = sciezka + ".tmp"
          with open(tmp, "wb") as f:
              f.write(dane)
              f.flush()              # bufor Pythona do jądra
              os.fsync(f.fileno())   # z jądra na dysk
          os.replace(tmp, sciezka)   # rename(): atomowa podmiana
          fd = os.open(katalog, os.O_RDONLY)
          try:
              os.fsync(fd)           # wpis w katalogu na dysk
          finally:
              os.close(fd)
      ```

      W skrypcie powłoki to samo da się złożyć z `sync`, które z podanymi plikami synchronizuje tylko je <a class="ref" href="#zrodlo-55">[55]</a>:

      ```
      printf '%s\n' "$nowa_tresc" > config.tmp
      sync config.tmp
      mv config.tmp config
      sync .
      ```

      Manual `sync` zastrzega przy tym, że gwarancje trwałości różnią się między systemami <a class="ref" href="#zrodlo-55">[55]</a>.

      ### Wyścigi zapisu i odczytu

      POSIX to standard, który opisuje interfejs systemu operacyjnego: wywołania, powłokę i podstawowe narzędzia, tak żeby programy dało się przenosić między systemami uniksowymi na poziomie kodu źródłowego <a class="ref" href="#zrodlo-56">[56]</a>. Co do zapisu POSIX obiecuje dwie rzeczy. Po udanym `write()` do zwykłego pliku każdy późniejszy `read()` z tych samych miejsc pliku musi zwrócić nowe dane <a class="ref" href="#zrodlo-57">[57]</a>. I każde pojedyncze wywołanie `write()` jest atomowe. Co do równoległych zapisów wielu wątków do jednego pliku, standard nic więcej nie mówi i odsyła do kontroli współbieżności w aplikacji <a class="ref" href="#zrodlo-57">[57]</a>. Strona man Linuksa dodaje, że nie wszystkie systemy plików są tu zgodne z POSIX <a class="ref" href="#zrodlo-8">[8]</a>.

      W praktyce wychodzi z tego pięć typowych sytuacji.

      **Czytelnik widzi pusty albo niepełny plik.** `echo tekst > plik` najpierw obcina plik do zera (`O_TRUNC`), a dopiero potem pisze. Proces, który czyta w tym oknie, na przykład monitoring sprawdzający plik statusu, dostaje zero bajtów. Przy dłuższym pliku zapisywanym wieloma `write()` dostaje fragment. Atomowość dotyczy jednego wywołania, a nie „zapisu pliku”. Do tego `write()` może zapisać mniej bajtów, niż prosiłeś, i program musi sprawdzić wynik <a class="ref" href="#zrodlo-8">[8]</a>. Rozwiązanie to bezpieczny zapis z poprzedniego rozdziału: czytelnik widzi albo starą, albo nową wersję.

      **Dwa procesy dopisują do jednego logu.** Bez `O_APPEND` każdy proces pamięta własną pozycję w pliku i może nadpisać to, co przed chwilą dopisał drugi. Z `O_APPEND` (czyli `>>` w powłoce) przesunięcie na koniec pliku i zapis to jeden atomowy krok <a class="ref" href="#zrodlo-24">[24]</a>. Wyjątek to NFS: klient musi dopisywanie symulować i nie da się tego zrobić bez wyścigu <a class="ref" href="#zrodlo-24">[24]</a>. Logi z wielu procesów na udziale NFS lepiej zbierać przez jeden proces albo przez syslog.

      **Dwa procesy dzielą jeden otwarty plik.** Po `fork()` rodzic i dziecko mają wspólny opis otwartego pliku, a w nim jedną pozycję <a class="ref" href="#zrodlo-22">[22]</a>. Do Linuksa 3.14 równoległe `write()` przez taki wspólny opis nie aktualizowały pozycji atomowo i dane mogły się na siebie nałożyć. Poprawione w 3.14 <a class="ref" href="#zrodlo-8">[8]</a>.

      **Kilka procesów pisze do jednego potoku.** Zapisy mniejsze niż `PIPE_BUF` są atomowe i nie przeplatają się z innymi. Na Linuksie `PIPE_BUF` to 4096 bajtów <a class="ref" href="#zrodlo-58">[58]</a>. Dłuższe linie logów z kilku procesów w jednym potoku mogą się wymieszać w połowie linii.

      **Najpierw sprawdzam, potem otwieram.** `access()` przed `open()` to klasyczna dziura TOCTOU (time of check to time of use): między sprawdzeniem a otwarciem ktoś podmienia plik, np. na dowiązanie do `/etc/shadow`. Strona man każe tego unikać <a class="ref" href="#zrodlo-59">[59]</a>. Zamiast pytać, czy wolno, otwórz plik i obsłuż błąd.

      ### Blokady w przestrzeni użytkownika

      Gdy procesy muszą się umówić, kto pisze, używają blokad plików. Linux ma trzy ich rodziny i wszystkie są doradcze (advisory): działają tylko między procesami, które same z nich korzystają <a class="ref" href="#zrodlo-60">[60]</a>. Proces, który blokad nie używa, pisze, jakby ich nie było.

      - `flock()` blokuje cały plik <a class="ref" href="#zrodlo-61">[61]</a>. W skryptach przez polecenie `flock`.
      - `fcntl()` z `F_SETLK` blokuje zakresy bajtów, ale z pułapką: zamknięcie dowolnego deskryptora do tego pliku zwalnia wszystkie blokady procesu. Strona man komentuje to krótko: „This is bad” <a class="ref" href="#zrodlo-60">[60]</a>.
      - Blokady OFD (open file description) to zakresy bajtów bez tej pułapki, przypięte do otwartego pliku, a nie do procesu. Są od Linuksa 3.15 <a class="ref" href="#zrodlo-60">[60]</a>.

      Blokady obowiązkowe (mandatory) Linux miał, ale działały zawodnie: `write()`, który zachodził na blokowany fragment, mógł zmienić dane już po tym, jak ktoś inny założył blokadę <a class="ref" href="#zrodlo-60">[60]</a>. Fedora i RHEL 8 wyłączyły je po 2015 roku, a w jądrze 5.15 zostały usunięte całkiem <a class="ref" href="#zrodlo-62">[62]</a>.
  - name: "Otchłań"
    audience: "Dla kogoś, kto chce wiedzieć, co jądro robi między syscallem a dyskiem"
    body: |
      ### VFS

      VFS (Virtual File System) to warstwa w jądrze, która daje programom jeden interfejs do systemu plików i pozwala różnym systemom plików działać obok siebie <a class="ref" href="#zrodlo-42">[42]</a>. Dzięki niej ten sam `openat()` i ten sam `read()` działają na XFS, na ext4, na udziale NFS i na wirtualnym `/proc`. Program nie wie, co jest pod spodem. VFS operuje na trzech obiektach:

      - **dentry** to wpis w ścieżce. Żyje tylko w RAM, nigdy nie trafia na dysk i istnieje wyłącznie dla wydajności,
      - **inode** to i-węzeł w pamięci: sam obiekt, czyli plik, katalog, FIFO,
      - **file** to plik otwarty przez konkretny proces, ze wskaźnikiem do operacji (`f_op`) danego systemu plików <a class="ref" href="#zrodlo-42">[42]</a>.

      Otwarcie pliku to przejście ścieżki przez cache dentry i przydział struktury `file` <a class="ref" href="#zrodlo-42">[42]</a>. Deskryptor, który dostaje program, to najniższy wolny numer <a class="ref" href="#zrodlo-24">[24]</a>, stąd `3` przy pierwszym otwartym pliku.

      ### System plików: ext4 i XFS

      Pod VFS siedzi konkretny system plików. W Fedorze Server domyślny jest XFS <a class="ref" href="#zrodlo-11">[11]</a>, a desktopowe wydania Fedory od wersji 33 używają Btrfs <a class="ref" href="#zrodlo-63">[63]</a>.

      ext4 domyślnie (`data=ordered`) prowadzi przez dziennik tylko metadane. Dane zapisuje przed zatwierdzeniem metadanych, które na nie wskazują <a class="ref" href="#zrodlo-50">[50]</a>. XFS też zapisuje w dzienniku zmiany metadanych, z wyprzedzeniem (write-ahead logging), żeby po awarii każda operacja dała się odtworzyć w całości albo wcale <a class="ref" href="#zrodlo-64">[64]</a>. Oba systemy opóźniają przydział bloków do chwili zapisu na dysk, bo wtedy pliki są mniej porozrzucane <a class="ref" href="#zrodlo-35">[35]</a>. Z tego samego powodu oba trafiły na problem pustych plików po awarii, opisany na poziomie 3.

      Największa różnica w budowie: XFS dzieli dysk na grupy alokacji (allocation groups), prawie niezależne kawałki z własnymi strukturami wolnego miejsca i i-węzłów. Według manuala `mkfs.xfs` więcej grup daje więcej równoległości przy przydzielaniu bloków i i-węzłów <a class="ref" href="#zrodlo-37">[37]</a>.

      Druga różnica wychodzi przy zmianie rozmiaru. ext4 powiększysz w locie, a zmniejszysz po odmontowaniu <a class="ref" href="#zrodlo-13">[13]</a>. XFS powiększysz tylko zamontowany. Zmniejszyć da się wyłącznie wolne miejsce w ostatniej grupie alokacji, od jądra 5.13, i jądro wypisuje wtedy w logu „EXPERIMENTAL online shrink feature enabled” <a class="ref" href="#zrodlo-12">[12]</a> <a class="ref" href="#zrodlo-65">[65]</a>. W praktyce miejsca z XFS nie oddasz bez skopiowania danych na nowy, mniejszy system plików.

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">Z mojego serwera: jak wygląda XFS</p>

      Cały dysk systemowy, razem z katalogiem domowym, to u mnie XFS. Tak wygląda `xfs_info /`, skrócone:

      ```
      meta-data=/dev/nvme0n1p2  isize=512    agcount=32, agsize=15253632 blks
               =                crc=1        finobt=1, sparse=1, rmapbt=1
               =                reflink=1    bigtime=1 inobtcount=1 nrext64=1
      data     =                bsize=4096   blocks=488116224, imaxpct=5
      naming   =version 2       bsize=4096   ascii-ci=0, ftype=1, parent=1
      log      =internal log    bsize=4096   blocks=238338, version=2
      ```

      Widać tu 32 grupy alokacji, blok 4 KiB i dziennik wewnątrz systemu plików. `imaxpct=5` to najwyżej 5% miejsca na i-węzły, domyślnie dla systemów plików od 1 do 50 TB <a class="ref" href="#zrodlo-37">[37]</a>. `ftype=1` to typ pliku zapisany w katalogu, który `ls` dostaje w `d_type`.

      </aside>

      Tanenbaum opisuje te same piętra od strony teorii w rozdziale o systemach plików (dzienniki, wirtualne systemy plików, spójność) i w studium przypadku Linuksa <a class="ref" href="#zrodlo-17">[17]</a>.

      ### Pod systemem plików: partycja, LVM, dysk

      <figure>
      <a class="fig-zoom" href="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/interaktywne/sciezka-zapisu.html" target="_blank" rel="noopener" title="Otwórz interaktywnie (przybliżanie)"><img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-pod-fs.svg" alt="Schemat ścieżki zapisu pod systemem plików. Proces woła write(), dane trafiają do VFS i page cache, potem do XFS albo ext4. Na serwerze jubilee bez LVM żądanie idzie do partycji GPT nvme0n1p2, potem do blk-mq z 32 kolejkami sprzętowymi i do dysku NVMe. Na węźle k3s z LVM po drodze jest device mapper z celem dm-linear, potem partycja z fizycznym woluminem, blk-mq i dysk" loading="lazy"></a>
      <figcaption>Ta sama ścieżka na dwóch maszynach: górny wiersz to mój serwer bez LVM, dolny węzeł klastra z LVM. Każda warstwa przelicza numer sektora i przepuszcza flagi flush i FUA.</figcaption>
      </figure>

      System plików nie wie, gdzie fizycznie leżą jego bloki. Wysyła do warstwy blokowej żądania (`bio`) z numerem sektora na swoim urządzeniu, a kolejne warstwy ten numer przeliczają. Warstwa blokowa to część jądra, która zbiera żądania odczytu i zapisu, kolejkuje je i przekazuje sterownikom dysków.

      **Partycja.** Dysk dzieli się na partycje: ciągłe, wydzielone kawałki, opisane w tablicy partycji na początku dysku. Dziś to zwykle GPT. Każdą partycję widać w systemie jako osobne urządzenie, np. `nvme0n1p2`, i może mieć własny system plików. Dla jądra partycja to tylko przesunięcie. Funkcja `blk_partition_remap()` ma komentarz „Remap block n of partition p to block n+start(p) of the disk” i dodaje do numeru sektora początek partycji <a class="ref" href="#zrodlo-66">[66]</a>. Gdy zmienisz tablicę partycji na działającym systemie (np. `fdisk` albo `parted` na dodatkowym dysku), jądro trzeba o tym poinformować. Od tego jest `partprobe` <a class="ref" href="#zrodlo-67">[67]</a>.

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">Z mojego serwera: XFS prosto na partycji</p>

      ```
      $ lsblk -o NAME,TYPE,FSTYPE,SIZE,MOUNTPOINTS   (skrócone)
      nvme0n1     disk         1.8T
      |-nvme0n1p1 part vfat      1G /boot/efi
      `-nvme0n1p2 part xfs     1.8T /
      ```

      Bez LVM. Partycja z XFS zaczyna się od sektora 2 099 200: 1 MiB odstępu na początku dysku i 1 GiB partycji EFI.

      </aside>

      **LVM.** Na węzłach mojego klastra k3s jest dodatkowa warstwa. LVM łączy fizyczne woluminy (PV, zwykle partycje) w grupę i wycina z niej woluminy logiczne (LV), które dla systemu plików wyglądają jak zwykłe dyski. LVM to narzędzia w przestrzeni użytkownika, a samą pracę robi device mapper w jądrze <a class="ref" href="#zrodlo-14">[14]</a>. Wolumin logiczny to urządzenie `/dev/dm-N` z tabelą, która mówi, który zakres sektorów leży na którym fizycznym woluminie. Najprostszy cel, `linear`, dokumentacja jądra nazywa podstawowym klockiem menedżerów woluminów <a class="ref" href="#zrodlo-68">[68]</a>. Tabelę zobaczysz przez `dmsetup table`.

      Dwie funkcje LVM zmieniają ścieżkę zapisu:

      - **Snapshot** działa jak kopia przy zapisie (copy-on-write). Przy zapisie do oryginału device mapper najpierw przenosi stare dane do osobnego urządzenia COW snapshotu <a class="ref" href="#zrodlo-69">[69]</a>. Każdy taki zapis kosztuje więc więcej. Gdy miejsce na COW się skończy, snapshot staje się bezużyteczny i zwraca błędy <a class="ref" href="#zrodlo-69">[69]</a>.
      - **Thin pool** przydziela miejsce dopiero przy zapisie. Gdy pula się zapełni, zapisy dostają błąd od razu albo czekają w kolejce, domyślnie 60 sekund, a potem i tak dostają błąd. Manual ostrzega, że może to uszkodzić system plików i wymagać naprawy <a class="ref" href="#zrodlo-70">[70]</a>. Zajętość puli trzeba więc pilnować jak wolnego miejsca na dysku.

      **Kolejki do dysku.** Pod partycją pracuje blk-mq: programowe kolejki na każdy procesor albo węzeł, każda z własną blokadą, i sprzętowe kolejki, z których sterownik bierze żądania <a class="ref" href="#zrodlo-71">[71]</a>. Planista I/O może zmieniać kolejność żądań, zanim trafią do dysku. Aktywny planista to ten w nawiasie kwadratowym w `/sys/block/<dysk>/queue/scheduler` <a class="ref" href="#zrodlo-72">[72]</a>. Oba dyski NVMe na moim serwerze mają po 32 kolejki sprzętowe i nie używają planisty (`none`). Serwer ma jeszcze dwa dyski SATA, na których nie ma systemu plików z tego tekstu. Mają po jednej kolejce i planistę `bfq`.

      ### fsync() przez cały stos

      Z poziomu 3 wiesz, że `fsync()` czeka, aż urządzenie potwierdzi zapis. Kłopot w tym, że dyski mają własny, ulotny cache zapisu. Plik `/sys/block/<dysk>/queue/write_cache` pokazuje jedną z dwóch wartości <a class="ref" href="#zrodlo-72">[72]</a>:

      - `write back`: dysk ma włączony cache zapisu i potwierdza zapis, gdy dane są w tym cache, jeszcze przed zapisem na nośnik,
      - `write through`: dysk potwierdza dopiero po zapisie na nośnik.

      U mnie wszystkie fizyczne dyski pokazują `write back`. Do tego pliku da się też pisać, ale zmienia to tylko to, co jądro myśli o dysku, a nie sam dysk. Dokumentacja ostrzega, że przestawienie na `write through` może być niebezpieczne, bo jądro przestaje wtedy wysyłać polecenia opróżnienia cache <a class="ref" href="#zrodlo-72">[72]</a>.

      Dlatego system plików dokłada do żądań dwie flagi <a class="ref" href="#zrodlo-73">[73]</a>:

      - `REQ_PREFLUSH`: zanim to żądanie ruszy, opróżnij cache dysku, żeby wszystko, co dysk już potwierdził, było na nośniku,
      - `REQ_FUA`: FUA to Force Unit Access, czyli zapis z pominięciem ulotnego cache dysku <a class="ref" href="#zrodlo-72">[72]</a>. Zakończenie takiego żądania przychodzi dopiero wtedy, gdy jego dane są na nośniku <a class="ref" href="#zrodlo-73">[73]</a>.

      <figure>
      <a class="fig-zoom" href="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/interaktywne/fsync.html" target="_blank" rel="noopener" title="Otwórz interaktywnie (przybliżanie)"><img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-fsync.svg" alt="Diagram sekwencji fsync. Proces woła fsync, system plików wysyła brudne dane jako zwykłe zapisy, a potem zapis z flagami REQ_PREFLUSH i REQ_FUA. Warstwa blokowa opróżnia cache dysku, wysyła zapis, a gdy dysk nie obsługuje FUA, wysyła po nim osobny flush. Dopiero potwierdzenie z dysku kończy fsync" loading="lazy"></a>
      <figcaption>fsync() kończy się dopiero wtedy, gdy dysk potwierdzi, że dane są na nośniku, a nie w jego cache.</figcaption>
      </figure>

      System plików nie musi wiedzieć, co jest pod nim <a class="ref" href="#zrodlo-73">[73]</a>. Jeśli dysk nie obsługuje FUA, warstwa blokowa po zapisie wysyła osobne polecenie flush <a class="ref" href="#zrodlo-73">[73]</a>. Czy dysk FUA obsługuje, pokazuje `/sys/block/<dysk>/queue/fua` <a class="ref" href="#zrodlo-72">[72]</a>. U mnie dyski SATA nie obsługują (`0`), a NVMe tak. Jeśli urządzenie w ogóle nie ma cache zapisu, jądro zdejmuje obie flagi <a class="ref" href="#zrodlo-73">[73]</a> <a class="ref" href="#zrodlo-66">[66]</a>. Każda warstwa, która przemapowuje żądania, musi przekazać FUA w dół i rozesłać flush do wszystkich urządzeń pod sobą <a class="ref" href="#zrodlo-73">[73]</a>. Dla woluminu rozłożonego na dwa dyski flush musi trafić do obu.

      ### Blokady w jądrze: semafory, muteksy, rwsem

      Gdy dwa procesy jednocześnie zmieniają tę samą strukturę w jądrze, na przykład ten sam plik, ktoś musi pilnować kolejności. Bez tego powstaje wyścig: wynik zależy od tego, kto był szybszy. Fragment kodu, który w danej chwili może wykonywać tylko jeden proces, to region krytyczny. Tanenbaum w rozdziale o synchronizacji idzie od wyścigu i regionu krytycznego, przez semafory, do muteksów <a class="ref" href="#zrodlo-17">[17]</a>. Semafor wymyślił Dijkstra: specjalna zmienna całkowita z operacjami P i V, czyli „zajmij” i „zwolnij” <a class="ref" href="#zrodlo-74">[74]</a>.

      Jądro Linuksa ma wszystkie te prymitywy. Wszystkie trzy niżej to blokady usypiające: proces, który nie dostanie blokady, zasypia i nie zużywa procesora, aż blokada się zwolni <a class="ref" href="#zrodlo-75">[75]</a>.

      - `semaphore` to semafor zliczający, jak licznik wolnych miejsc na parkingu: wpuszcza tyle procesów, ile ma miejsc, i nie pamięta, kto wjechał <a class="ref" href="#zrodlo-75">[75]</a>. Dokumentacja jądra radzi w nowym kodzie używać zamiast niego muteksów i mechanizmu completion, którym jeden wątek czeka, aż inny zgłosi koniec pracy <a class="ref" href="#zrodlo-75">[75]</a>.
      - `mutex` jest jak klucz do jednej łazienki. W środku może być tylko jeden proces, a oddać klucz może tylko ten, kto go wziął <a class="ref" href="#zrodlo-76">[76]</a>. W jądrze jest od 2006 roku <a class="ref" href="#zrodlo-76">[76]</a>.
      - `rw_semaphore` działa jak czytelnia: wielu czytelników naraz albo jeden piszący, sam <a class="ref" href="#zrodlo-75">[75]</a>.

      Na ścieżce z tego tekstu najważniejszy jest `i_rwsem`, czyli `rw_semaphore` w każdym i-węźle. Dokumentacja blokad VFS rozpisuje, kto bierze go jak <a class="ref" href="#zrodlo-77">[77]</a>:

      - wyszukanie nazwy w katalogu (`lookup`) bierze go współdzielenie,
      - utworzenie pliku, katalogu i usunięcie (`create`, `mkdir`, `unlink`) na wyłączność,
      - czytanie katalogu (`iterate_shared`, czyli `getdents64`) współdzielenie, a do tego na wyłączność `f_pos_lock` otwartego pliku.

      W masowym katalogu każde wywołanie `getdents64` z `ls` trzyma `i_rwsem` katalogu do odczytu, więc tworzenie i kasowanie plików w tym katalogu czeka, aż się skończy. Pojedyncze wywołanie jest krótkie, ale przy milionie plików i aplikacji, która cały czas tworzy nowe, robi się z tego kolejka.

      **Przykład: dwa procesy piszą do jednego pliku.** Zwykły zapis przez page cache bierze `i_rwsem` pliku na wyłączność na cały czas kopiowania danych. W kodzie ogólnym jądra to `inode_lock()` i `inode_unlock()` wokół zapisu <a class="ref" href="#zrodlo-78">[78]</a>, ext4 robi to samo <a class="ref" href="#zrodlo-79">[79]</a>. XFS bierze własną blokadę `XFS_IOLOCK_EXCL` <a class="ref" href="#zrodlo-52">[52]</a>, a ta w kodzie XFS to po prostu blokada do zapisu na tym samym `i_rwsem` <a class="ref" href="#zrodlo-80">[80]</a>. Gdy proces A i proces B jednocześnie wołają `write()` na tym samym pliku, jeden czeka, aż drugi skończy:

      <figure>
      <a class="fig-zoom" href="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/interaktywne/blokada.html" target="_blank" rel="noopener" title="Otwórz interaktywnie (przybliżanie)"><img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-blokada.svg" alt="Diagram sekwencji: proces A woła write i dostaje i_rwsem pliku na wyłączność. Proces B też woła write, blokada jest zajęta, więc B śpi w jądrze. A kopiuje swoje bajty do page cache, zwalnia blokadę i write wraca. B budzi się z blokadą, kopiuje swoje bajty i zwalnia blokadę" loading="lazy"></a>
      <figcaption>Na jednym pliku <code>write()</code> z dwóch procesów idą po kolei, a nie naraz. Gdzie trafią dane, zależy już od pozycji w pliku.</figcaption>
      </figure>

      Blokada pilnuje, żeby dwa wywołania `write()` nie przeplatały się w połowie. Nie pilnuje, gdzie dane wylądują. Dokumentacja zaznacza, że `i_rwsem` nie chroni pozycji w pliku przed równoległymi zmianami, bo o to ma zadbać przestrzeń użytkownika <a class="ref" href="#zrodlo-77">[77]</a>. Jeśli każdy proces otworzył plik osobno, każdy ma własną pozycję w pliku <a class="ref" href="#zrodlo-24">[24]</a>. Bez `O_APPEND` oba mogą więc pisać w to samo miejsce i drugi nadpisze pierwszego. Z `O_APPEND` każdy zapis ląduje na końcu pliku <a class="ref" href="#zrodlo-24">[24]</a>. Gdy procesy dzielą jeden otwarty plik, np. po `fork()`, wspólnej pozycji pilnuje osobna blokada `f_pos_lock` (poziom 3). Na poziomie pojedynczych stron cache pilnuje jeszcze blokada folio, czyli grupy stron pamięci zarządzanych razem <a class="ref" href="#zrodlo-77">[77]</a>.

      ### Kolejność sprawdzania uprawnień

      <figure>
      <a class="fig-zoom" href="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-uprawnienia.svg" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-uprawnienia.svg" alt="Schemat: kolejność sprawdzania w jądrze dla openat. DAC czyli prawa i capabilities, potem cgroup urządzeń, potem moduły LSM: SELinux i BPF. Obok, poza ścieżką syscalla, polkit rozmawiający z usługami przez D-Bus" loading="lazy"></a>
      <figcaption>SELinux pyta się dopiero wtedy, gdy klasyczne prawa pozwolą. Polkit jest poza tą ścieżką.</figcaption>
      </figure>

      Przy każdym otwarciu pliku jądro sprawdza trzy rzeczy. Najpierw pojęcia:

      - **DAC** (discretionary access control, swobodna kontrola dostępu) to klasyczne prawa uniksowe: właściciel pliku sam decyduje, kto może czytać, pisać i wykonywać <a class="ref" href="#zrodlo-81">[81]</a> <a class="ref" href="#zrodlo-82">[82]</a>.
      - **Capabilities** to kawałki, na które Linux podzielił uprawnienia roota, żeby dało się dać programowi tylko część z nich <a class="ref" href="#zrodlo-81">[81]</a>. `CAP_DAC_OVERRIDE` pomija sprawdzanie praw zapisu, odczytu i wykonania <a class="ref" href="#zrodlo-81">[81]</a>.
      - **cgroup** (control group) to grupa procesów, którym jądro może narzucić wspólne ograniczenia. Kontroler urządzeń decyduje, które pliki urządzeń procesy z grupy mogą otwierać i tworzyć <a class="ref" href="#zrodlo-83">[83]</a>. W cgroup v2 robi to mały program BPF podpięty do grupy (o BPF więcej przy Tetragonie) <a class="ref" href="#zrodlo-84">[84]</a>.
      - **LSM** (Linux Security Modules) to szkielet w jądrze, w który wpinają się dodatkowe kontrole bezpieczeństwa. Korzystają z niego głównie systemy obowiązkowej kontroli dostępu (MAC, mandatory access control), w których o prawach decyduje polityka, a nie właściciel pliku: SELinux, Smack, Tomoyo, AppArmor <a class="ref" href="#zrodlo-85">[85]</a>. Słowo „moduł” jest mylące, bo to nie są ładowalne moduły jądra. Wybiera się je przy kompilacji i przy starcie systemu <a class="ref" href="#zrodlo-85">[85]</a>.

      W kodzie jądra funkcja `inode_permission()` w `fs/namei.c`, po wstępnych sprawdzeniach (m.in. czy system plików nie jest tylko do odczytu i czy plik nie ma flagi immutable), robi te trzy kroki po kolei i kończy przy pierwszej odmowie <a class="ref" href="#zrodlo-3">[3]</a>:

      ```c
      retval = do_inode_permission(idmap, inode, mask);   /* DAC */
      if (unlikely(retval))
          return retval;
      retval = devcgroup_inode_permission(inode, mask);   /* cgroup urządzeń */
      if (unlikely(retval))
          return retval;
      return security_inode_permission(idmap, inode, mask); /* LSM: SELinux i inne */
      ```

      Przy samym otwarciu pliku jest jeszcze osobny hak LSM, `security_file_open()` <a class="ref" href="#zrodlo-86">[86]</a>. Listę aktywnych modułów LSM pokazuje `/sys/kernel/security/lsm` <a class="ref" href="#zrodlo-87">[87]</a>.

      ### SELinux

      SELinux to metkownica. Każdy proces, plik, port i gniazdo dostaje metkę, czyli kontekst w postaci `użytkownik:rola:typ:poziom`, a polityka odpowiada na pytanie, czy podmiot z daną metką może wykonać akcję na obiekcie z inną metką <a class="ref" href="#zrodlo-4">[4]</a>. Decyzja opiera się głównie na typie. Typ procesu nazywa się domeną. Polityka domyślnie niczego nie pozwala, chyba że reguła na to zezwala. Przykład z dokumentacji Red Hata: serwer WWW działa w domenie `httpd_t`, pliki w `/var/www/html` mają typ `httpd_sys_content_t`, a pliki w `/tmp` typ `tmp_t`, do którego reguły dla serwera WWW nie ma <a class="ref" href="#zrodlo-4">[4]</a>. Metkę pliku SELinux trzyma w atrybucie rozszerzonym `security.selinux` <a class="ref" href="#zrodlo-32">[32]</a>, dlatego `ls -Z` dokłada do każdego pliku jego odczyt <a class="ref" href="#zrodlo-5">[5]</a>.

      Ta sama dokumentacja podaje, że reguły SELinux są sprawdzane po DAC, więc jeśli DAC odmówi pierwszy, w logu nie będzie żadnej odmowy SELinux <a class="ref" href="#zrodlo-4">[4]</a>. Brak wpisu AVC, czyli odmowy SELinux w logu audytu (szczegóły niżej), może więc oznaczać tylko tyle, że sprawdzanie w ogóle nie doszło do SELinux.

      AVC (access vector cache) to pamięć podręczna decyzji SELinux. Odmowy trafiają do `/var/log/audit/audit.log` jako wpisy `type=AVC` <a class="ref" href="#zrodlo-4">[4]</a>. Metki plików zobaczysz przez `ls -Z`, odmowy z ostatnich 10 minut przez `ausearch -m AVC -i -ts recent` <a class="ref" href="#zrodlo-88">[88]</a>, a wyjaśnienie przez `sealert -l "*"` <a class="ref" href="#zrodlo-89">[89]</a>.

      Na moim serwerze `id -Z` pokazuje `unconfined_u:unconfined_r:unconfined_t`, a plik w katalogu domowym ma typ `user_home_t` (to widać w `ls -Z`). Zwykłego użytkownika SELinux na Fedorze praktycznie nie ogranicza. Pilnuje usług w ograniczonych domenach.

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">Z mojego homelaba: plugin GPU i SELinux</p>

      Na moim klastrze K3s (lekka dystrybucja Kubernetesa) działa plugin GPU, Intel device plugin. Ogłasza kubeletowi, czyli agentowi Kubernetesa na węźle, że węzeł ma zintegrowaną kartę graficzną, żeby Jellyfin i Immich mogły transkodować wideo bez trybu privileged. Upstream uruchamia plugin w domenie `container_device_plugin_t`. U mnie połączenie z gniazdem `kubelet.sock` kończyło się `EACCES`, a w `audit.log` nie było ani jednego wpisu AVC.

      Powód: ta domena może łączyć się z kubeletem w domenie `kubelet_t`, takiej jak w OpenShifcie. Kubelet w K3s działa jako `container_runtime_t`. Odmowa była objęta regułą `dontaudit`, czyli polityka odmawia i celowo tego nie loguje. Red Hat opisuje to w dokumentacji rozwiązywania problemów: jeśli nic nie znalazłeś, tymczasowo wyłącz reguły dontaudit przez `semodule -DB`, powtórz scenariusz, a potem włącz je z powrotem przez `semodule -B` <a class="ref" href="#zrodlo-89">[89]</a>.

      Wtedy poszedłem na skróty: plugin dostał domenę `spc_t` <a class="ref" href="#zrodlo-90">[90]</a>. Nazwa pochodzi od „super privileged container”, koncepcji kontenera z pełnym dostępem do hosta opisanej przez Dana Walsha <a class="ref" href="#zrodlo-91">[91]</a>. W polityce `container-selinux` ta domena jest oznaczona jako `unconfined_domain_noaudit` <a class="ref" href="#zrodlo-90">[90]</a>. SELinux na węźle jest włączony, ale tego kontenera praktycznie nie ogranicza i nawet nie loguje. Tak samo skończył node-exporter z monitoringu, który bez `spc_t` nie czytał `/host/proc/1/mountinfo` i alerty o kończącym się miejscu na dysku by milczały. SELinux na węzłach dalej działa, ale dwa wyjątki dla rzeczy, które „inaczej nie działały”, zostały na stałe.

      **Co powinienem poprawić i jak to wdrożyć**

      Brakuje co najmniej jednej reguły: domena pluginu musi móc połączyć się z gniazdem kubeleta w domenie `container_runtime_t`. Red Hat pokazuje, jak dodać taką regułę jako lokalny moduł polityki. Najprostszy jest jeden plik w składni CIL (Common Intermediate Language, prosty język zapisu reguł SELinux), z prefiksem `local_` w nazwie, żeby własne moduły było łatwo odróżnić <a class="ref" href="#zrodlo-89">[89]</a>:

      ```
      # local_k3s_device_plugin.cil
      (allow container_device_plugin_t container_runtime_t (unix_stream_socket (connectto)))
      ```

      Wdrożenie na każdym węźle:

      ```
      semodule -i local_k3s_device_plugin.cil          # instalacja, polityka przeładowuje się w locie
      semodule -lfull | grep local_                     # lokalne moduły mają priorytet 400
      sesearch -A --source=container_device_plugin_t --target=container_runtime_t --class=unix_stream_socket
      ```

      Wycofanie to `semodule -r local_k3s_device_plugin` <a class="ref" href="#zrodlo-89">[89]</a>. Potem:

      1. Moduł trafia do Ansible i instaluje się na każdym węźle, łącznie z nowym. Ręczne `semodule -i` na jednym węźle to ten sam wyjątek, który zostaje na lata, tylko w innym miejscu.
      2. W manifeście pluginu `spc_t` zamieniam z powrotem na `container_device_plugin_t`.
      3. Na jednym węźle na czas zmiany włączam logowanie dontaudit (`semodule -DB`), sprawdzam `ausearch -m AVC -ts recent` dla domeny pluginu i wyłączam je z powrotem (`semodule -B`). Jeśli wyjdą kolejne odmowy, każda dostaje osobną regułę. Red Hat ostrzega, że reguły proponowane przez `audit2allow` bywają błędne, więc jego wynik traktuję tylko jako podpowiedź <a class="ref" href="#zrodlo-92">[92]</a>.
      4. Sprawdzenie, że działa: pody pluginu działają w nowej domenie (`ps -eZ`), każdy węzeł ogłasza zasób `gpu.intel.com/i915`, a Jellyfin dalej transkoduje sprzętowo.
      5. To samo dla node-exportera: zamiast `spc_t` reguły na odczyt tego, czego naprawdę potrzebuje.

      Na RHEL-u z supportem Red Hat zaleca wstawiać wyłącznie reguły z ich opisanych problemów i rozwiązań i nie pisać własnych <a class="ref" href="#zrodlo-89">[89]</a>. Na własnym klastrze na Fedorze to ja odpowiadam za politykę, więc reguła ma komentarz w repo, skąd się wzięła.

      </aside>

      ### Polkit

      Polkit działa w przestrzeni użytkownika i rozmawia przez systemową szynę D-Bus, czyli kanał, którym procesy w systemie wysyłają sobie komunikaty <a class="ref" href="#zrodlo-15">[15]</a>. Model jest taki: nieuprzywilejowany program (np. menedżer plików) prosi uprzywilejowaną usługę (np. UDisks) o akcję. Usługa pyta polkit, czy ten podmiot może, i dopiero wtedy działa albo odmawia <a class="ref" href="#zrodlo-93">[93]</a>. Akcje są zdefiniowane w plikach XML w `/usr/share/polkit-1/actions`, a reguły pisze się w JavaScripcie w `/etc/polkit-1/rules.d` <a class="ref" href="#zrodlo-15">[15]</a>.

      Przykład: montowanie pendrive’a to akcja `org.freedesktop.udisks2.filesystem-mount`. Dla aktywnej lokalnej sesji jest dozwolona bez hasła, w innych sytuacjach wymaga uwierzytelnienia administratora <a class="ref" href="#zrodlo-94">[94]</a>. Podgląd: `pkaction --action-id org.freedesktop.udisks2.filesystem-mount --verbose` <a class="ref" href="#zrodlo-95">[95]</a>.

      Dlatego polkit nie pojawia się w `strace ls`. Jądro przy `openat()` decyduje samo. Polkit wchodzi do gry, gdy prosisz demona, czyli usługę systemową działającą w tle: systemd, NetworkManager, UDisks.

      **Plik otwarty przez Ciebie a przez demona.** Różnica jest w tym, kogo widzi jądro. Gdy wpisujesz `ls`, plik otwiera proces `ls`, a jądro sprawdza jego poświadczenia: Twój UID i Twoją domenę SELinux. Gdy w menedżerze plików klikasz „Zamontuj”, menedżer nie otwiera urządzenia sam. Wysyła prośbę przez D-Bus do UDisks, a urządzenie otwiera i montuje demon `udisksd`. Jądro widzi tylko demona. O Tobie nie wie nic.

      Demon zwykle działa jako root, a proces z uprawnieniami roota omija sprawdzanie praw do plików (DAC) <a class="ref" href="#zrodlo-81">[81]</a>. Jądro przepuści go więc do pliku, do którego Ty nie masz dostępu. Ogranicza go jeszcze tylko jego własna domena SELinux. Dlatego o tym, czy obsłużyć Twoją prośbę, musi zdecydować sam demon. Dokumentacja polkit nazywa demona mechanizmem, a proces, który prosi, podmiotem, i pisze, że mechanizm zwykle traktuje podmiot jako niezaufany <a class="ref" href="#zrodlo-15">[15]</a>. Decyzję oddaje polkitowi. Polkit dostaje informacje o procesie, który prosi: PID, nazwę użytkownika, sesję i to, czy sesja jest lokalna i aktywna <a class="ref" href="#zrodlo-15">[15]</a>. Akcja może mieć osobne ustawienia dla dowolnego klienta (`allow_any`), dla nieaktywnej sesji na lokalnej konsoli (`allow_inactive`) i dla aktywnej (`allow_active`). Wartością jest „tak”, „nie” albo prośba o hasło użytkownika lub administratora <a class="ref" href="#zrodlo-15">[15]</a>. Sam demon `polkitd` działa jako nieuprzywilejowany użytkownik systemowy `polkitd` <a class="ref" href="#zrodlo-15">[15]</a>.

      Dwa inne układy spotkasz na serwerze częściej niż UDisks: usługę użytkownika i kontener.

      **Usługa użytkownika w systemd.** Oprócz systemd z PID 1, który uruchamia usługi systemowe (bez ustawionego `User=` jako root <a class="ref" href="#zrodlo-96">[96]</a>), każdy użytkownik może mieć własną instancję menedżera, `systemd --user`. Systemowy menedżer uruchamia ją jako jednostkę `user@UID.service` <a class="ref" href="#zrodlo-97">[97]</a>. Usługi z tej instancji działają z Twoim UID, bo menedżer zwykłego użytkownika nie może przełączyć tożsamości na kogoś innego <a class="ref" href="#zrodlo-96">[96]</a>. Dla jądra taka usługa to po prostu Ty: te same prawa do plików i ta sama domena SELinux. Polkit nie jest tu potrzebny, bo usługa nie ma więcej uprawnień niż osoba, która ją prosi. Żeby usługa użytkownika działała bez zalogowania, np. od razu po restarcie serwera, trzeba włączyć lingering przez `loginctl enable-linger`. Wtedy menedżer użytkownika startuje razem z systemem i zostaje po wylogowaniu <a class="ref" href="#zrodlo-98">[98]</a>.

      **Kontener w Podmanie.** Podman nie ma demona: kontener uruchamiasz zwykłym poleceniem, a większość poleceń działa z prawami zwykłego użytkownika <a class="ref" href="#zrodlo-99">[99]</a>. Bez roota Podman korzysta z przestrzeni nazw użytkownika (user namespace), czyli przesuwa numery UID i GID: kontener dostaje blok identyfikatorów przydzielony Ci w plikach `/etc/subuid` i `/etc/subgid` <a class="ref" href="#zrodlo-100">[100]</a>. Root w kontenerze to w rzeczywistości Twój użytkownik na hoście <a class="ref" href="#zrodlo-100">[100]</a>. Jądro sprawdza więc prawa do plików dla Twojego UID, a nie dla roota.

      Do tego dochodzi metkownica. Proces w kontenerze dostaje domenę `container_t` i parę kategorii MCS, czyli dopisek na metce, inny dla każdego kontenera (pomiar w ramce niżej). Kontener nie odczyta więc pliku z Twojego katalogu domowego, chociaż UID się zgadza: plik ma metkę `user_home_t`, a polityka nie pozwala na to domenie kontenera. Manual Podmana ostrzega, że bez właściwej metki system bezpieczeństwa może nie pozwolić procesom w kontenerze korzystać z zamontowanych plików. Rozwiązaniem jest przyrostek `:Z` przy montowaniu: Podman nadaje wtedy plikom prywatną metkę i korzystać z nich może tylko ten jeden kontener. Przyrostek `:z` daje metkę wspólną dla wielu kontenerów <a class="ref" href="#zrodlo-101">[101]</a>.

      Model z gniazdem wraca, gdy włączysz `podman system service`. To usługa z API zgodnym z Dockerem, dla narzędzi, które go oczekują. Ma wersję systemową i wersję użytkownika, `podman.socket` w `systemd --user` <a class="ref" href="#zrodlo-102">[102]</a>. Wersja użytkownika daje temu, kto pisze do gniazda, tylko Twoje uprawnienia. Dla porównania Docker w domyślnej konfiguracji ma demona działającego jako root, a jego dokumentacja ostrzega, że członkostwo w grupie `docker` daje uprawnienia na poziomie roota <a class="ref" href="#zrodlo-103">[103]</a>.

      | | `ls` w terminalu | „Zamontuj” (UDisks) | usługa `systemd --user` | kontener w Podmanie bez roota |
      |---|---|---|---|---|
      | kto woła jądro | proces `ls`, dziecko basha | demon `udisksd` | proces usługi uruchomiony przez Twój menedżer | proces w kontenerze, uruchomiony przez Twój `podman` |
      | czyj UID sprawdza DAC | Twój | roota | Twój | Twój (root w kontenerze to Ty na hoście) |
      | domena SELinux (u mnie) | `unconfined_t` | `devicekit_disk_t` | `unconfined_t` | `container_t` z kategoriami MCS, np. `s0:c600,c788` |
      | kto decyduje, czy możesz prosić | jądro, z praw i metek pliku | polkit, z akcji i rodzaju sesji | nikt nie musi, usługa ma Twoje prawa | jądro: Twoje prawa i metka kontenera |
      | co widać przy odmowie | `EACCES` w `strace`, ewentualnie wpis AVC | błąd zwrócony przez demona albo okno z prośbą o hasło | to samo co przy `ls` | `Permission denied` w kontenerze, np. przy montowaniu bez `:Z` |

      Z tego wynika praktyczna rzecz dla kogoś, kto pisze własną usługę działającą jako root i przyjmującą prośby od użytkowników. Jądro nie sprawdzi za Ciebie, kto prosi, bo sprawdza tylko Twoją usługę. To usługa musi zapytać polkit albo sama zweryfikować klienta. Jeśli tego nie zrobi, każdy, kto może się z nią połączyć, dostaje jej uprawnienia. Domena SELinux usługi ogranicza wtedy szkody, ale ich nie zapobiega.

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">Z mojego serwera: kto jest kim</p>

      `ps -eo user,label,comm` na moim serwerze pokazuje, że `udisksd`, `NetworkManager` i `systemd-logind` działają jako root, każdy w swojej domenie SELinux (`devicekit_disk_t`, `NetworkManager_t`, `systemd_logind_t`). `polkitd` działa jako użytkownik `polkitd` w domenie `policykit_t`. Moja sesja w terminalu to `unconfined_t`. Unit `udisks2` nie ustawia `User=`, więc systemd uruchamia go jako root. Obok systemowego systemd (domena `init_t`) działa moja instancja `systemd --user`, z moim UID i w domenie `unconfined_t`. Lingering mam wyłączony. Dockera na tym serwerze nie ma, jest Podman.

      </aside>

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">Z mojego serwera: Podman bez roota</p>

      `podman info` pokazuje u mnie tryb bez roota i włączony SELinux. Uruchomiłem kontener z obrazem Fedory:

      ```
      $ podman run --rm fedora:45 sh -c 'id; cat /proc/self/attr/current; cat /proc/self/uid_map'
      uid=0(root) gid=0(root) groups=0(root)
      system_u:system_r:container_t:s0:c705,c756
               0       1000          1
               1     524288      65536
      ```

      W kontenerze jestem rootem, ale mapa UID mówi, że root w kontenerze to UID 1000, czyli mój użytkownik na hoście. Pozostałe 65 536 identyfikatorów pochodzi z mojego zakresu w `/etc/subuid`. Dwa kontenery uruchomione obok siebie dostały różne kategorie: `container_t:s0:c600,c788` i `container_t:s0:c59,c370`. Pilnujący ich proces `conmon` działał jako ja, w domenie `container_runtime_t`.

      Potem zamontowałem katalog z mojego domu. Bez `:Z` skończyło się na `cat: /dane/plik: Permission denied`, chociaż w kontenerze byłem rootem, a plik należał do mnie. Z `:Z` plik dało się odczytać. W kontenerze należał do roota, na hoście dalej do UID 1000, a jego metka na hoście zmieniła się z `user_home_t` na `container_file_t:s0:c362,c710`. Ta zmiana zostaje na dysku, więc nie montuję tak katalogów, z których korzystają inne programy.

      </aside>

      Jest jedno miejsce, gdzie polkit dotyka zwykłego terminala: `pkexec`, który uruchamia program jako inny użytkownik po autoryzacji <a class="ref" href="#zrodlo-104">[104]</a>. Plik `pkexec` ma bit SUID: jądro uruchamia go z prawami właściciela pliku, czyli roota, niezależnie od tego, kto go wywołał <a class="ref" href="#zrodlo-23">[23]</a>.

      <aside class="ramka ramka-ciekawostka">
      <p class="ramka-tytul">Ciekawostka: PwnKit</p>

      W styczniu 2022 Qualys opisał w `pkexec` podatność PwnKit (CVE-2021-4034). `pkexec` był podatny od powstania w maju 2009 roku. Każdy lokalny użytkownik mógł dostać pełnego roota, także na Fedorze, i działało to nawet wtedy, gdy demon polkit nie był uruchomiony <a class="ref" href="#zrodlo-105">[105]</a>. Przyczyną było wywołanie programu z pustą listą argumentów (`argc == 0`) i odczyt poza tablicą `argv`. Tymczasowa mitygacja z raportu to zdjęcie bitu SUID: `chmod 0755 /usr/bin/pkexec` <a class="ref" href="#zrodlo-105">[105]</a>.

      </aside>

      ### Tetragon

      Tetragon to obserwacja i egzekwowanie w czasie rzeczywistym oparte na eBPF, z filtrowaniem bezpośrednio w jądrze <a class="ref" href="#zrodlo-16">[16]</a>. eBPF to małe programy, które jądro przyjmuje do środka i przed załadowaniem sprawdza, czy nie mogą zaszkodzić działającemu systemowi <a class="ref" href="#zrodlo-106">[106]</a>. Reguły Tetragona opisuje zasób `TracingPolicy` i podpina je w punktach zaczepienia <a class="ref" href="#zrodlo-107">[107]</a>:

      - kprobe pozwala podpiąć się pod dowolną funkcję jądra, ale zależy od jego wersji,
      - tracepoint to punkt na stałe wbudowany w jądro, stabilny między wersjami,
      - uprobe działa tak samo, tylko w programach w przestrzeni użytkownika,
      - hak LSM to to samo miejsce, w którym decyduje SELinux.

      Tetragon działa w Kubernetesie, ale też jako zwykła usługa systemd <a class="ref" href="#zrodlo-108">[108]</a>.

      Przykładowa polityka monitorowania plików z repozytorium Tetragona podpina kprobe pod funkcję `security_file_permission` <a class="ref" href="#zrodlo-109">[109]</a>, czyli w miejscu, z którego jądro woła haki LSM, także SELinux. Różnica: SELinux ma statyczną politykę na metkach plików, a Tetragon dynamiczny program filtrujący po ścieżkach, procesach i podach, bez etykiet.

      Tetragon umie też reagować: akcja `Sigkill` zabija proces synchronicznie <a class="ref" href="#zrodlo-110">[110]</a>. Dokumentacja zastrzega przy tym, że `SIGKILL` wysłany w trakcie `write()` nie gwarantuje, że dane nie trafią do pliku <a class="ref" href="#zrodlo-111">[111]</a>. Żeby operacja się nie wykonała, trzeba połączyć go z akcją `Override`, która zwraca błąd z wywołania. A `Override` na zwykłych funkcjach jądra działa tylko na jądrze z `CONFIG_BPF_KPROBE_OVERRIDE`. Wyjątkiem są haki `security_*`: od jądra 5.7 da się je nadpisać innym mechanizmem (`fmod_ret`) <a class="ref" href="#zrodlo-110">[110]</a>. Czyli „Tetragon zablokuje zapis do /etc” wymaga też sprawdzenia konfiguracji jądra.

      Do zabawy bez Tetragona wystarczy bpftrace. Ta linijka pokazuje każdy `openat` w systemie z nazwą procesu i pliku <a class="ref" href="#zrodlo-112">[112]</a>:

      ```
      bpftrace -e 'tracepoint:syscalls:sys_enter_openat { printf("%s %s\n", comm, str(args.filename)); }'
      ```

      ### Ściąga

      | Chcesz zobaczyć | Polecenie |
      |---|---|
      | czy to builtin, alias czy program | `type echo ls` |
      | wszystkie syscalle i ich liczbę | `strace ls`, `strace -c ls` |
      | przekierowanie w powłoce | `strace -f -e trace=openat,fcntl,dup2,close,write bash -c 'echo t > p'` |
      | ile danych czeka na zapis | `grep -E 'Dirty\|Writeback' /proc/meminfo` |
      | układ dysków od partycji do systemu plików | `lsblk -o NAME,TYPE,FSTYPE,SIZE,MOUNTPOINTS` |
      | budowa XFS (grupy, dziennik, `ftype`) | `xfs_info /` |
      | wolne i-węzły | `df -i` |
      | woluminy LVM i ich mapowanie | `lvs -o +devices`, `dmsetup table` |
      | kolejki, planista, cache zapisu dysku | `cat /sys/block/nvme0n1/queue/{scheduler,write_cache,fua}` |
      | aktywne moduły LSM | `cat /sys/kernel/security/lsm` |
      | tryb i konteksty SELinux | `getenforce`, `ls -Z`, `ps -Z $$` |
      | odmowy SELinux | `ausearch -m AVC -i -ts recent` |
      | akcje polkit | `pkaction --action-id ... --verbose` |
      | jako kto i w jakiej domenie działają usługi | `ps -eo user,label,comm` |
      | usługi użytkownika i lingering | `systemctl --user list-units`, `loginctl show-user $USER -p Linger` |
      | czy Podman działa bez roota | `podman info --format '{{.Host.Security.Rootless}}'` |
      | mapa UID kontenera bez roota | `podman unshare cat /proc/self/uid_map` |
      | metki procesów w kontenerach | `ps -eZ \| grep container_t` |
      | każdy openat w systemie | jednolinijkowiec bpftrace wyżej |
footer: |
  <p style="font-size:0.85em;color:#8d837c">Jak powstał ten tekst: na bazie mojej pracy z Linuksem i pomiarów na moim serwerze. Przy researchu, pomiarach, sprawdzaniu źródeł, redakcji i grafikach pomagał mi Claude, czyli AI. Ilustrację na górze wygenerował lokalnie model Z-Image-Turbo. Przykłady i wnioski są moje. Pomiary pochodzą z mojego serwera, a pozostałe twierdzenia mają źródła na liście poniżej.</p>

  ## Źródła

  1. <span id="zrodlo-1"></span>Linux man-pages, [intro(2)](https://man7.org/linux/man-pages/man2/intro.2.html): „A system call is an entry point into the Linux kernel”.
  2. <span id="zrodlo-2"></span>Linux man-pages, [syscalls(2)](https://man7.org/linux/man-pages/man2/syscalls.2.html): „The system call is the fundamental interface between an application and the Linux kernel”.
  3. <span id="zrodlo-3"></span>Kod jądra Linux, [fs/namei.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/fs/namei.c), funkcja `inode_permission()`.
  4. <span id="zrodlo-4"></span>Red Hat, [RHEL 9, Using SELinux, rozdz. 1: Getting started with SELinux](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/getting-started-with-selinux_using-selinux).
  5. <span id="zrodlo-5"></span>SELinux, [selinux(8)](https://man7.org/linux/man-pages/man8/selinux.8.html): tryby enforcing/permissive/disabled, konteksty w atrybutach rozszerzonych, źle oznaczony system plików, `/.autorelabel`.
  6. <span id="zrodlo-6"></span>SELinux, [restorecon(8)](https://man7.org/linux/man-pages/man8/restorecon.8.html).
  7. <span id="zrodlo-7"></span>Linux man-pages, [nfs(5)](https://man7.org/linux/man-pages/man5/nfs.5.html): opcja `rdirplus`.
  8. <span id="zrodlo-8"></span>Linux man-pages, [write(2)](https://man7.org/linux/man-pages/man2/write.2.html).
  9. <span id="zrodlo-9"></span>Linux man-pages, [close(2)](https://man7.org/linux/man-pages/man2/close.2.html).
  10. <span id="zrodlo-10"></span>Kod jądra Linux, [mm/page-writeback.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/mm/page-writeback.c): domyślne 5 s, 30 s, 10% i 20%.
  11. <span id="zrodlo-11"></span>Fedora Wiki, [QA:Testcase Server filesystem default](https://fedoraproject.org/wiki/QA:Testcase_Server_filesystem_default): „At present, the default is XFS”.
  12. <span id="zrodlo-12"></span>xfsprogs, [xfs_growfs(8)](https://man7.org/linux/man-pages/man8/xfs_growfs.8.html): zmniejszanie tylko ostatniej grupy alokacji.
  13. <span id="zrodlo-13"></span>e2fsprogs, [resize2fs(8)](https://man7.org/linux/man-pages/man8/resize2fs.8.html).
  14. <span id="zrodlo-14"></span>LVM2, [lvm(8)](https://man7.org/linux/man-pages/man8/lvm.8.html).
  15. <span id="zrodlo-15"></span>polkit, [polkit(8)](https://polkit.pages.freedesktop.org/polkit/polkit.8.html).
  16. <span id="zrodlo-16"></span>Tetragon, [Overview](https://tetragon.io/docs/overview/).
  17. <span id="zrodlo-17"></span>Andrew S. Tanenbaum, Herbert Bos, *Systemy operacyjne. Wydanie V*, [Helion 2024](https://helion.pl/ksiazki/sysop5.htm) (oryg. *Modern Operating Systems*, 5th ed., Pearson 2023): podrozdz. 2.4.1 Wyścig, 2.4.2 Regiony krytyczne, 2.4.5 Semafory, 2.4.6 Muteksy, rozdz. 4 Systemy plików, 10.6 System plików Linuksa.
  18. <span id="zrodlo-18"></span>Linux man-pages, [pty(7)](https://man7.org/linux/man-pages/man7/pty.7.html).
  19. <span id="zrodlo-19"></span>Linux man-pages, [termios(3)](https://man7.org/linux/man-pages/man3/termios.3.html): tryb kanoniczny, `ISIG`, `VINTR`.
  20. <span id="zrodlo-20"></span>Bash, [bash(1)](https://man7.org/linux/man-pages/man1/bash.1.html): sekcje ALIASES, Pipelines, EXPANSION, READLINE i SHELL BUILTIN COMMANDS.
  21. <span id="zrodlo-21"></span>Bash, [Bash Reference Manual: Command Search and Execution](https://www.gnu.org/software/bash/manual/html_node/Command-Search-and-Execution.html).
  22. <span id="zrodlo-22"></span>Linux man-pages, [fork(2)](https://man7.org/linux/man-pages/man2/fork.2.html).
  23. <span id="zrodlo-23"></span>Linux man-pages, [execve(2)](https://man7.org/linux/man-pages/man2/execve.2.html): dziedziczenie deskryptorów, E2BIG i limit argumentów.
  24. <span id="zrodlo-24"></span>Linux man-pages, [open(2)](https://man7.org/linux/man-pages/man2/open.2.html): `O_SYNC`, `O_DSYNC`, `O_DIRECT`, `O_APPEND`.
  25. <span id="zrodlo-25"></span>Bash, [Bash Reference Manual: Redirections](https://www.gnu.org/software/bash/manual/html_node/Redirections.html).
  26. <span id="zrodlo-26"></span>Linux man-pages, [dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html).
  27. <span id="zrodlo-27"></span>GNU coreutils, [src/ls.c](https://github.com/coreutils/coreutils/blob/master/src/ls.c) (mirror na GitHubie): `opendir`/`readdir`, maska `statx` w `calc_req_mask()`, warunek `check_stat` w `gobble_file()` (`-F` i kolory), wąski przypadek w `print_dir`.
  28. <span id="zrodlo-28"></span>Linux man-pages, [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html).
  29. <span id="zrodlo-29"></span>Linux man-pages, [getdents(2)](https://man7.org/linux/man-pages/man2/getdents.2.html).
  30. <span id="zrodlo-30"></span>Linux man-pages, [statx(2)](https://man7.org/linux/man-pages/man2/statx.2.html).
  31. <span id="zrodlo-31"></span>Jonathan Corbet, [„statx() v3”](https://lwn.net/Articles/707602/), LWN, 30.11.2016.
  32. <span id="zrodlo-32"></span>Linux man-pages, [xattr(7)](https://man7.org/linux/man-pages/man7/xattr.7.html).
  33. <span id="zrodlo-33"></span>Linux man-pages, [inode(7)](https://man7.org/linux/man-pages/man7/inode.7.html).
  34. <span id="zrodlo-34"></span>Dokumentacja jądra, [ext4: Directory Entries](https://docs.kernel.org/filesystems/ext4/directory.html): htree.
  35. <span id="zrodlo-35"></span>XFS, [XFS Algorithms & Data Structures, 3rd Edition](https://mirrors.edge.kernel.org/pub/linux/utils/fs/xfs/docs/xfs_filesystem_structure.pdf) (kernel.org): rozdz. 20 (formaty katalogów), 13.4 (i-węzły po 64), wstęp (opóźniona alokacja, grupy alokacji).
  36. <span id="zrodlo-36"></span>GNU coreutils, [ls(1)](https://man7.org/linux/man-pages/man1/ls.1.html).
  37. <span id="zrodlo-37"></span>xfsprogs, [mkfs.xfs(8)](https://man7.org/linux/man-pages/man8/mkfs.xfs.8.html): `agcount`, `ftype`, `maxpct`.
  38. <span id="zrodlo-38"></span>GNU coreutils, [GNU Coreutils manual: What information is listed](https://www.gnu.org/software/coreutils/manual/html_node/What-information-is-listed.html): znaczniki `.`, `+` i `?` po prawach.
  39. <span id="zrodlo-39"></span>e2fsprogs, [mke2fs(8)](https://man7.org/linux/man-pages/man8/mke2fs.8.html): opcja `-i`.
  40. <span id="zrodlo-40"></span>GNU findutils, [find(1)](https://man7.org/linux/man-pages/man1/find.1.html): `-maxdepth`, `-exec {} +`.
  41. <span id="zrodlo-41"></span>strace, [strace(1)](https://man7.org/linux/man-pages/man1/strace.1.html).
  42. <span id="zrodlo-42"></span>Dokumentacja jądra, [Overview of the Linux Virtual File System](https://docs.kernel.org/filesystems/vfs.html).
  43. <span id="zrodlo-43"></span>Dokumentacja jądra, [Documentation for /proc/sys/vm/](https://docs.kernel.org/admin-guide/sysctl/vm.html).
  44. <span id="zrodlo-44"></span>Linux man-pages, [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html).
  45. <span id="zrodlo-45"></span>Linux man-pages, [sync_file_range(2)](https://man7.org/linux/man-pages/man2/sync_file_range.2.html).
  46. <span id="zrodlo-46"></span>Linux man-pages, [io_uring(7)](https://man7.org/linux/man-pages/man7/io_uring.7.html).
  47. <span id="zrodlo-47"></span>Jonathan Corbet, [„ext4 and data loss”](https://lwn.net/Articles/322823/), LWN, 11.03.2009.
  48. <span id="zrodlo-48"></span>LWN.net, [The LWN.net FAQ](https://lwn.net/op/FAQ.lwn): Jonathan Corbet jako jeden z pierwszych redaktorów i Executive Editor.
  49. <span id="zrodlo-49"></span>Kod jądra Linux, [MAINTAINERS](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/MAINTAINERS): wpis DOCUMENTATION.
  50. <span id="zrodlo-50"></span>Dokumentacja jądra, [ext4: Journal (jbd2)](https://docs.kernel.org/filesystems/ext4/journal.html).
  51. <span id="zrodlo-51"></span>Dokumentacja jądra, [ext4 (admin guide)](https://docs.kernel.org/admin-guide/ext4.html): `auto_da_alloc`.
  52. <span id="zrodlo-52"></span>Kod jądra Linux, [fs/xfs/xfs_file.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/fs/xfs/xfs_file.c), funkcja `xfs_file_release()`.
  53. <span id="zrodlo-53"></span>Linux man-pages, [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html).
  54. <span id="zrodlo-54"></span>Python, [os: os.fsync, os.replace](https://docs.python.org/3/library/os.html).
  55. <span id="zrodlo-55"></span>GNU coreutils, [sync(1)](https://man7.org/linux/man-pages/man1/sync.1.html).
  56. <span id="zrodlo-56"></span>The Open Group, [POSIX.1-2024 (Base Specifications Issue 8), Introduction, 1.1 Scope](https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap01.html).
  57. <span id="zrodlo-57"></span>The Open Group, [POSIX.1-2024, write()](https://pubs.opengroup.org/onlinepubs/9799919799/functions/write.html).
  58. <span id="zrodlo-58"></span>Linux man-pages, [pipe(7)](https://man7.org/linux/man-pages/man7/pipe.7.html).
  59. <span id="zrodlo-59"></span>Linux man-pages, [access(2)](https://man7.org/linux/man-pages/man2/access.2.html).
  60. <span id="zrodlo-60"></span>Linux man-pages, [fcntl_locking(2)](https://man7.org/linux/man-pages/man2/fcntl_locking.2.html).
  61. <span id="zrodlo-61"></span>Linux man-pages, [flock(2)](https://man7.org/linux/man-pages/man2/flock.2.html).
  62. <span id="zrodlo-62"></span>Jeff Layton, [„fs: remove mandatory file locking support”](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/commit/?id=f7e33bdbd6d1bdf9c3df8bba5abcf3399f957ac3), commit w jądrze Linux, 19.08.2021.
  63. <span id="zrodlo-63"></span>Fedora Wiki, [Changes/BtrfsByDefault](https://fedoraproject.org/wiki/Changes/BtrfsByDefault): Fedora 33.
  64. <span id="zrodlo-64"></span>Dokumentacja jądra, [XFS Logging Design](https://docs.kernel.org/filesystems/xfs/xfs-delayed-logging-design.html).
  65. <span id="zrodlo-65"></span>Kod jądra Linux, commit [fb2fc172 „xfs: support shrinking unused space in the last AG”](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/commit/?id=fb2fc172018599a6564aab4ac0dce79bf94bd6bc) (Linux 5.13), wywołanie `xfs_warn_experimental(mp, XFS_EXPERIMENTAL_SHRINK)` w fs/xfs/xfs_fsops.c i treść komunikatu w fs/xfs/xfs_message.c.
  66. <span id="zrodlo-66"></span>Kod jądra Linux, [block/blk-core.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/block/blk-core.c): `blk_partition_remap()` i obsługa `REQ_PREFLUSH`/`REQ_FUA` bez cache zapisu.
  67. <span id="zrodlo-67"></span>GNU parted, [partprobe(8)](https://man7.org/linux/man-pages/man8/partprobe.8.html).
  68. <span id="zrodlo-68"></span>Dokumentacja jądra, [dm-linear](https://docs.kernel.org/admin-guide/device-mapper/linear.html).
  69. <span id="zrodlo-69"></span>Dokumentacja jądra, [Device-mapper snapshot support](https://docs.kernel.org/admin-guide/device-mapper/snapshot.html).
  70. <span id="zrodlo-70"></span>LVM2, [lvmthin(7)](https://man7.org/linux/man-pages/man7/lvmthin.7.html): „Thin Pool Data Exhaustion”.
  71. <span id="zrodlo-71"></span>Dokumentacja jądra, [Multi-Queue Block IO Queueing Mechanism (blk-mq)](https://docs.kernel.org/block/blk-mq.html).
  72. <span id="zrodlo-72"></span>Dokumentacja jądra, [ABI stable symbols, sysfs-block](https://docs.kernel.org/admin-guide/abi-stable.html): `write_cache`, `fua`, `scheduler`.
  73. <span id="zrodlo-73"></span>Dokumentacja jądra, [Explicit volatile write back cache control](https://docs.kernel.org/block/writeback_cache_control.html).
  74. <span id="zrodlo-74"></span>Edsger W. Dijkstra, [„Cooperating sequential processes” (EWD 123)](https://www.cs.utexas.edu/~EWD/transcriptions/EWD01xx/EWD123.html), transkrypcja w E. W. Dijkstra Archive, University of Texas at Austin.
  75. <span id="zrodlo-75"></span>Dokumentacja jądra, [Lock types and their rules](https://docs.kernel.org/locking/locktypes.html).
  76. <span id="zrodlo-76"></span>Dokumentacja jądra, [Generic Mutex Subsystem](https://docs.kernel.org/locking/mutex-design.html).
  77. <span id="zrodlo-77"></span>Dokumentacja jądra, [Locking (VFS)](https://docs.kernel.org/filesystems/locking.html): `i_rwsem`, `iterate_shared`, `f_pos_lock`, blokada folio.
  78. <span id="zrodlo-78"></span>Kod jądra Linux, [mm/filemap.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/mm/filemap.c), funkcja `generic_file_write_iter()`.
  79. <span id="zrodlo-79"></span>Kod jądra Linux, [fs/ext4/file.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/fs/ext4/file.c), funkcja `ext4_buffered_write_iter()`.
  80. <span id="zrodlo-80"></span>Kod jądra Linux, [fs/xfs/xfs_inode.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/fs/xfs/xfs_inode.c), funkcja `xfs_ilock()`.
  81. <span id="zrodlo-81"></span>Linux man-pages, [capabilities(7)](https://man7.org/linux/man-pages/man7/capabilities.7.html).
  82. <span id="zrodlo-82"></span>Linux man-pages, [path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html).
  83. <span id="zrodlo-83"></span>Dokumentacja jądra, [Device Whitelist Controller (cgroup v1)](https://docs.kernel.org/admin-guide/cgroup-v1/devices.html).
  84. <span id="zrodlo-84"></span>Dokumentacja jądra, [Control Group v2, Device controller](https://docs.kernel.org/admin-guide/cgroup-v2.html).
  85. <span id="zrodlo-85"></span>Dokumentacja jądra, [Linux Security Module Usage](https://docs.kernel.org/admin-guide/LSM/index.html).
  86. <span id="zrodlo-86"></span>Kod jądra Linux, [fs/open.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/fs/open.c): `security_file_open()`.
  87. <span id="zrodlo-87"></span>Dokumentacja jądra, [Linux Security Module Development](https://docs.kernel.org/security/lsm.html).
  88. <span id="zrodlo-88"></span>audit, [ausearch(8)](https://man7.org/linux/man-pages/man8/ausearch.8.html): „Recent is 10 minutes ago”.
  89. <span id="zrodlo-89"></span>Red Hat, [RHEL 9, Using SELinux: Troubleshooting problems related to SELinux](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/troubleshooting-problems-related-to-selinux_using-selinux).
  90. <span id="zrodlo-90"></span>containers/container-selinux, [container.te](https://github.com/containers/container-selinux/blob/main/container.te): `unconfined_domain_noaudit(spc_t)`.
  91. <span id="zrodlo-91"></span>Dan Walsh, [„Introducing a Super Privileged Container Concept”](https://developers.redhat.com/blog/2014/11/06/introducing-a-super-privileged-container-concept), Red Hat Developer, 6.11.2014.
  92. <span id="zrodlo-92"></span>Red Hat, [RHEL 9, Using SELinux: Writing a custom SELinux policy](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/writing-a-custom-selinux-policy_using-selinux): ostrzeżenie o regułach z `audit2allow`.
  93. <span id="zrodlo-93"></span>polkit, [Writing polkit applications](https://polkit.pages.freedesktop.org/polkit/polkit-apps.html).
  94. <span id="zrodlo-94"></span>UDisks, [polkit actions](https://storaged.org/doc/udisks2-api/latest/udisks-polkit-actions.html).
  95. <span id="zrodlo-95"></span>polkit, [pkaction(1)](https://polkit.pages.freedesktop.org/polkit/pkaction.1.html).
  96. <span id="zrodlo-96"></span>systemd, [systemd.exec(5)](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html).
  97. <span id="zrodlo-97"></span>systemd, [user@.service(5)](https://www.freedesktop.org/software/systemd/man/latest/user@.service.html).
  98. <span id="zrodlo-98"></span>systemd, [loginctl(1)](https://www.freedesktop.org/software/systemd/man/latest/loginctl.html).
  99. <span id="zrodlo-99"></span>Podman, [podman(1)](https://docs.podman.io/en/latest/markdown/podman.1.html).
  100. <span id="zrodlo-100"></span>Podman, [Basic setup and use of Podman in a rootless environment](https://github.com/podman-container-tools/podman/blob/main/docs/tutorials/rootless_tutorial.md).
  101. <span id="zrodlo-101"></span>Podman, [podman-run(1)](https://docs.podman.io/en/latest/markdown/podman-run.1.html).
  102. <span id="zrodlo-102"></span>Podman, [podman-system-service(1)](https://docs.podman.io/en/latest/markdown/podman-system-service.1.html).
  103. <span id="zrodlo-103"></span>Docker, [Linux post-installation steps for Docker Engine](https://docs.docker.com/engine/install/linux-postinstall/).
  104. <span id="zrodlo-104"></span>polkit, [pkexec(1)](https://polkit.pages.freedesktop.org/polkit/pkexec.1.html).
  105. <span id="zrodlo-105"></span>Qualys, [„pwnkit: Local Privilege Escalation in polkit’s pkexec (CVE-2021-4034)”](https://www.qualys.com/2022/01/25/cve-2021-4034/pwnkit.txt), 25.01.2022.
  106. <span id="zrodlo-106"></span>Linux man-pages, [bpf(2)](https://man7.org/linux/man-pages/man2/bpf.2.html).
  107. <span id="zrodlo-107"></span>Tetragon, [Hook points](https://tetragon.io/docs/concepts/tracing-policy/hooks/).
  108. <span id="zrodlo-108"></span>Tetragon, [Package deployment](https://tetragon.io/docs/installation/package/).
  109. <span id="zrodlo-109"></span>Tetragon, [przykładowa polityka file_monitoring.yaml](https://github.com/cilium/tetragon/blob/main/examples/quickstart/file_monitoring.yaml).
  110. <span id="zrodlo-110"></span>Tetragon, [Selectors: akcje Sigkill i Override](https://tetragon.io/docs/concepts/tracing-policy/selectors/).
  111. <span id="zrodlo-111"></span>Tetragon, [Enforcement](https://tetragon.io/docs/concepts/enforcement/).
  112. <span id="zrodlo-112"></span>bpftrace, [One-Liner Tutorial](https://github.com/bpftrace/bpftrace/blob/master/docs/tutorial_one_liners.md).
---
