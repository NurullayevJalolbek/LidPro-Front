# LidPro-Front — Agent Qoidalari

Kod yozishdan oldin `/Users/jalolbeknurullayev/lidpro-front/docs/architecture.md` strukturasiga qat'iy amal qil.

## Loyiha qoidalari va Full-Stack sinxronizatsiya
- Frontend arxitekturasi: `/Users/jalolbeknurullayev/lidpro-front/docs/architecture.md`
- Full-Stack sinxronizatsiya (Backend + Frontend): `/Users/jalolbeknurullayev/lidpro-front/docs/fullstack-sync.md`
- Backend manzili: `/Users/jalolbeknurullayev/lidpro-backend`
- Foydalanuvchi yangi sahifa yoki funksiya so‘rasa, `docs/fullstack-sync.md` dagi 3 bosqichni (Backend API -> Test -> Frontend ulash) alohida buyruq kutmasdan to‘liq bajar.

## Backend (Laravel) -> Frontend (Next.js) mosligi
Backenddan keladigan har bir yangi API uchun quyidagi ketma-ketlikda fayl yarat va ula:
1. **Types (`src/features/<modul>/types/`)**: Backenddagi `Resource` qaytaradigan JSON strukturaga mos TypeScript interfeyslarini yoz.
2. **Enums (`src/constants/enums.ts`)**: Backenddagi `app/Enums/` qiymatlari bilan bir xil enum/konstantalar ishlat (hardcode string yozma).
3. **Validation (`src/features/<modul>/schemas/`)**: Backenddagi `FormRequest` qoidalariga mos `zod` sxema tuz.
4. **API Client (`src/features/<modul>/api/`)**: `src/lib/axios.ts` (yoki `api-client.ts`) orqali endpointga so'rov yuboruvchi funksiyalarni yoz.
5. **Hooks (`src/features/<modul>/hooks/`)**: Ma'lumotni olish va yangilash uchun React Query hooklarini yoz.
6. **UI (`src/features/<modul>/components/` va `src/app/`)**: Sahifa va formalarni yig', backenddan keladigan `422` validatsiya xatolarini form fieldlariga bog'la.

## Qat'iy qoidalar
- `src/app/` ichidagi `page.tsx` fayllarida to'g'ridan-to'g'ri `fetch` yoki `axios` chaqirma; barcha API logika `src/features/<modul>/` ichida bo'lsin.
- Sana va pul formatlashda `src/lib/utils.ts` dagi tayyor funksiyalardan foydalan.

- CRM dizayn va doim yopiq sidebar qoidalari: `/Users/jalolbeknurullayev/lidpro-front/docs/crm-ui-rules.md`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
