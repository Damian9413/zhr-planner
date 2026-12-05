# ZHR Planner

API do planów pracy drużyny harcerskiej na wyjazd. Drużynowy układa plan, komenda hufca go sprawdza, komendant chorągwi widzi wszystkie plany.

To backend pracy inżynierskiej. Frontendu jeszcze nie ma.

## Architektura

Jeden projekt ASP.NET Core (.NET 10). Warstwy to katalogi, nie osobne projekty.

```text
HTTP  →  Controllers  →  Services (reguły)  →  AppDbContext  →  PostgreSQL
                ↘ Dtos + Mappings
Domain (encje i enumy) nie zna HTTP
```

Proste tworzenie i odczyt zostają w kontrolerze. Reguły, które potrzebują decyzji, są w serwisach: kto widzi plan, pokrycie celów, zmiana statusu, logowanie.

Pokrycie celu liczy się przy każdym odczycie i nie jest zapisywane. Cel jest pokryty, gdy suma wag zajęć wynosi co najmniej 10. Procent to `min(suma / 10, 100%)`.

## Uruchomienie lokalne

Potrzebne: .NET 10 SDK i Docker.

Baza:

```bash
docker compose up -d db
```

API na hoście, z migracjami i kontami deweloperskimi (start w `Development` sam woła `MigrateAsync` i seeder):

```bash
cd ZHRPlanner.Api
dotnet run --launch-profile http
```

API słucha na `http://localhost:5045`.

Całość w Dockerze (API na porcie 8080, baza w sieci Compose):

```bash
docker compose up -d --build
```

Kontener API w tym pliku ma `ASPNETCORE_ENVIRONMENT=Development`, więc też nakłada migracje i zakłada konta testowe. Tego ustawienia nie używaj na serwerze.

## Konta deweloperskie

Hasła są tylko do lokalnego Development. Na produkcji ich nie ma. Klucz JWT też nie może zostać tym z `appsettings.Development.json`.

| Email | Hasło | Rola |
|---|---|---|
| `druzynowy@example.com` | `dev-druzynowy` | drużynowy drużyny przykładowej |
| `komenda@example.com` | `dev-komenda` | komenda hufca przykładowego |
| `komendant@example.com` | `dev-komendant` | komendant chorągwi, widzi wszystkie plany |

Logowanie: `POST /api/auth/login` z `email` i `password`. Dalsze żądania: nagłówek `Authorization: Bearer <token>`.

## Role

- **Druzynowy** tworzy i edytuje plany swojej drużyny, dopóki plan jest szkicem albo wrócił z poprawek. Wysyła plan (`submit`).
- **KomendaHufca** widzi plany drużyn swojego hufca. Może odesłać plan do poprawek, zatwierdzić go i wpisać uwagę przy zajęciu, gdy plan jest wysłany.
- **KomendantChoragwi** widzi wszystkie plany. Nie zatwierdza ich.

Cudzy plan zwraca 404. Plan widoczny, ale nie do edycji, zwraca 403.

## Endpointy

Zasoby w liczbie mnogiej. Dziecko jest pod planem: `/api/workplans/{id}/goals`.

| Metoda | Adres | Po co |
|---|---|---|
| POST | `/api/auth/login` | token |
| GET, POST | `/api/hufce` | hufce (tworzy komendant) |
| GET, POST | `/api/troops` | drużyny |
| GET, POST, PUT, DELETE | `/api/workplans` i `/api/workplans/{id}` | plany |
| POST | `/api/workplans/{id}/submit` | wyślij |
| POST | `/api/workplans/{id}/request-changes` | odeślij do poprawek |
| POST | `/api/workplans/{id}/approve` | zatwierdź |
| GET, POST, PUT, DELETE | `/api/workplans/{id}/goals` | cele |
| GET, POST, PUT, DELETE | `/api/workplans/{id}/activities` | zajęcia |
| PUT | `/api/workplans/{id}/activities/{activityId}/feedback` | uwaga komendy |
| POST, PUT, DELETE | `/api/workplans/{id}/activities/{activityId}/goals/{goalId}` | waga celu |
| GET | `/api/workplans/{id}/goal-coverage` | procent pokrycia |
| GET, POST, PUT, DELETE | `/api/workplans/{id}/patrols` | zastępy bez imion |
| GET | `/api/workplans/{id}/summary` | podsumowanie planu |

Przykłady zapytań są w `ZHRPlanner.Api/ZHRPlanner.Api.http`.

## Testy

Testy jednostkowe nie używają bazy. Sprawdzają dozwolone zmiany statusu i procent pokrycia.

```bash
dotnet test
```

## Produkcja

Nie ustawiaj `Development`. Klucz JWT, wystawca, odbiorca i connection string mają przyjść ze zmiennych środowiskowych, nie z pliku w repozytorium:

```text
ASPNETCORE_ENVIRONMENT=Production
ConnectionStrings__DefaultConnection=...
Jwt__Issuer=...
Jwt__Audience=...
Jwt__Key=...   # co najmniej 32 znaki
```

Bez klucza o tej długości API nie wstanie. Konta `dev-*` powstają tylko w Development. Na produkcji trzeba założyć użytkowników osobno. W tym MVP nie ma publicznej rejestracji.
