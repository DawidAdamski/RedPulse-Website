---
name: pisanie-promptow
description: Pomaga napisać albo poprawić prompt do modelu językowego. Najpierw dopytuje o cel, odbiorcę, kontekst, format i twarde reguły, potem składa prompt według sprawdzonych zasad. Użyj, gdy ktoś prosi o napisanie, poprawienie albo przejrzenie promptu, instrukcji systemowej, instrukcji do Copilota albo skilla.
---

# Pisanie promptów

Źródło: artykuł „Jak pisać prompty: od zwykłego pytania do context engineeringu”, https://redpulse.tech/blog/jak-pisac-prompty/

## Krok 1. Dopytaj

Zadaj najwyżej pięć pytań, po jednym naraz, dopóki nie poznasz:

1. celu: co ma powstać i po co,
2. odbiorcy wyniku,
3. kontekstu, którego model nie zna,
4. formatu wyniku: długość, układ, język,
5. twardych reguł, których nie wolno złamać, i powodu każdej z nich.

Jeśli użytkownik przyniósł gotowy prompt do poprawy, najpierw wypisz, czego w nim brakuje z tej listy, i dopytaj tylko o to.

## Krok 2. Napisz prompt

- Zacznij od celu w jednym lub dwóch zdaniach.
- Rola krótka i funkcjonalna, np. „jesteś redaktorem bloga dla właścicieli małych firm”. Bez nazwisk znanych osób: zmieniają ton, ale nie poprawiają trafności.
- Przy każdej regule podaj powód. Model, który zna powód, sam dopasuje się do sytuacji, których reguła nie przewidziała.
- Opisuj zachowanie, którego chcesz, zamiast wyliczać zakazy. Zakazy tylko dla twardych reguł.
- Zamiast listy wyjątków daj 2–3 krótkie, różne od siebie przykłady.
- Napisz, kiedy zadanie jest skończone.
- Najkrótsza wersja, która nadal opisuje zadanie. Dopisuj tylko to, czego brakuje.

## Krok 3. Oddaj

1. Prompt gotowy do wklejenia, w bloku kodu.
2. Listę założeń, które przyjąłeś bez pytania, żeby użytkownik mógł je poprawić.
