# LidPro-Front — Next.js Loyiha Arxitekturasi va Strukturasi

## Loyiha maqsadi
**LidPro CRM** — o‘quv markazlarini avtomatlashtirish tizimining mijozlar (markaz rahbariyati, menejerlar, ma’murlar/xodimlar) ishlatadigan CRM veb-interfeysi.
Asosiy vazifasi: backend API’lar bilan barqaror ishlash hamda o‘quv markazining kundalik ish jarayonlarini (lidlar/o‘quvchilar, guruhlar, davomat, to‘lovlar, xodimlar va analitika/ko‘rsatkichlar) tezkor, qulay va tartibli boshqarish imkonini berish.
Interfeys to‘q (dark) CRM uslubida, doim yopiq (ixcham) sidebar bilan, aniq validatsiya va xato xabarlari hamda yuqori tezlikda ishlashi kerak.

---

## Papkalar strukturasi

```text
lidpro-front/
├── src/
│   ├── app/                                       # Next.js App Router (Sahifalar va layoutlar)
│   │   ├── (auth)/                                # Auth sahifalari (masalan, /login)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/                           # Asosiy CRM panel sahifalari
│   │   │   ├── page.tsx                           # Boshqaruv paneli / Dashboard
│   │   │   ├── leads/                             # Lidlar moduli
│   │   │   ├── students/                          # O‘quvchilar moduli
│   │   │   ├── groups/                            # Guruhlar / kurslar moduli
│   │   │   ├── attendance/                        # Davomat moduli
│   │   │   ├── payments/                          # To‘lovlar moduli
│   │   │   ├── teachers/                          # O‘qituvchilar / xodimlar moduli
│   │   │   └── layout.tsx                         # Doim yopiq sidebar va top header maketi
│   │   ├── layout.tsx                             # Root layout (Providerlar shu yerda ulanadi)
│   │   └── globals.css                            # Global stillar
│   │
│   ├── features/                                  # Modullar biznes logikasi (Backenddagi Services kabi)
│   │   ├── auth/
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── schemas/
│   │   │   └── types/
│   │   ├── students/
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── schemas/
│   │   │   └── types/
│   │   └── <boshqa-modullar>/
│   │
│   ├── components/                                # Umumiy UI komponentlar
│   │   ├── ui/                                    # Tugmalar, inputlar, modallar, badge’lar
│   │   ├── shared/                                # Jadval, pagination, filtr paneli, empty/error holatlar
│   │   └── layouts/                               # Doim yopiq Sidebar, Header va asosiy shell
│   │
│   ├── lib/                                       # API client, query client va yordamchi funksiyalar
│   │   ├── api-client.ts                          # Base URL, auth token, 401/422 xatolarni ushlash
│   │   └── utils.ts                               # Sana, valyuta va matn formatlash funksiyalari
│   │
│   ├── constants/                                 # Enum va route konstantalar
│   │   ├── enums.ts                               # Backend app/Enums bilan mos qiymatlar
│   │   └── routes.ts                              # Sahifa yo‘llari
│   │
│   ├── store/                                     # Global state (auth holati, tema, foydalanuvchi)
│   │   └── useAuthStore.ts
│   │
│   └── middleware.ts                              # Route himoyasi va redirect mantiqi
│
├── public/                                        # Statik rasmlar, ikonkalar, fontlar
├── docs/
│   ├── architecture.md                            # Loyiha maqsadi va papka strukturasi
│   ├── crm-ui-rules.md                            # CRM dizayn va doim yopiq sidebar qoidalari
│   └── fullstack-sync.md                          # Backend + Frontend avtomatik sinxronizatsiya qoidasi
├── AGENTS.md                                      # Agent uchun frontend yo‘riqnomasi
├── .env.local                                     # Frontend muhit o‘zgaruvchilari (masalan, API URL)
├── next.config.ts                                 # Next.js sozlamalari
├── package.json
└── tsconfig.json