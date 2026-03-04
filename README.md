# Finance Tracker

Prosta aplikacja do zarzadzania wydatkami: kategorie, budzety miesieczne, raporty i dashboard.

## Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- MongoDB + Mongoose
- Better Auth
- Tailwind CSS + komponenty UI
- Recharts (wykresy)

## Funkcje

- Logowanie i rejestracja
- Ochrona tras dla niezalogowanych (redirect do `/sign-in`)
- Wydatki: dodawanie, filtrowanie, usuwanie
- Kategorie: tworzenie i podsumowanie
- Budzety miesieczne: globalny i per kategoria
- Raporty: trendy, dystrybucja, insighty
- Toasty sukcesu i bledu
- Walidacja requestow API (Zod)

## Szybki start

1. Zainstaluj zaleznosci:

```bash
npm install
```

2. Dodaj `.env.local`:

```env
MONGODB_URI=mongodb://localhost:27017/finance-tracker
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
```

3. Uruchom aplikacje:

```bash
npm run dev
```

4. Otworz: `http://localhost:3000`

## Komendy

- `npm run dev` - development
- `npm run build` - build produkcyjny
- `npm run start` - start po buildzie
- `npm run lint` - lint
- `npx tsc --noEmit` - type-check

## API

- `GET/POST /api/categories`
- `GET/POST /api/expenses`
- `DELETE /api/expenses/[id]`
- `GET/PUT/DELETE /api/budgets`
- `GET /api/reports`
- `ALL /api/auth/[...all]`

## Widoki

- `/` - dashboard
- `/expanses` - wydatki
- `/categories` - kategorie
- `/reports` - raporty
- `/sign-in` - logowanie
- `/sign-up` - rejestracja

Uwaga: sciezka `/expanses` jest celowo taka sama jak w kodzie projektu.
