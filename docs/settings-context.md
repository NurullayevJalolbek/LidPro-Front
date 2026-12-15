# CRM sozlamalari va filtrlar

Asosiy sidebar’dagi **Sozlamalar** ikonkasi `/settings` sahifasini ochadi. Markazga berilgan ruxsatlarga qarab shu bo‘lim ichida quyidagi sahifalar chiqadi.

| Bo‘lim | Manzil | Qayerdan boshlash kerak |
| --- | --- | --- |
| Kompaniyalar | `/settings/companies` | Kompaniyaning yuridik ma’lumotlari, bank rekvizitlari va asosiy ofis lokatsiyasi. |
| Filiallar | `/settings/branches` | Kompaniyalar ichida **Filial qo‘shish** orqali yozuv yarating yoki ro‘yxatdagi **Tahrirlash** tugmasini bosing. |
| Xodimlar | `/settings/users` | Yangi xodim yarating yoki **Tahrirlash** orqali profil va biriktirishlarni yangilang. |
| Rollar va ruxsatlar | `/settings/roles` | Avval rol yarating va unga kerakli ruxsatlarni belgilang. So‘ng ushbu rolni **Xodimlar** bo‘limida biriktiring. |

Bir nechta markazga kirish huquqi bo‘lsa, markaz tanlovi ichki menyu ostida chiqadi. Bitta markaz bo‘lsa, uning nomi ko‘rsatiladi. Ichki menyu sahifalar o‘rtasida tanlangan markazni tegishli ruxsat mavjud bo‘lganda saqlaydi.

## Filtr va amallar

- Filiallarda nom, kompaniya, manzil, telefon va faollik holati bo‘yicha filtr bor.
- Xodimlarda ism, lavozim, login, telefon, holat, kompaniya, rol va filial bo‘yicha filtr bor.
- Rollarda nom va ruxsat bo‘yicha filtr bor.
- **Filtr** bosilganda o‘ng panel ochiladi. **Qo‘llash** ro‘yxatni yangilaydi, **Tozalash** faol filtrlarni olib tashlaydi. Yopish tugmasi, Escape yoki panel tashqarisini bosish qo‘llanmagan tanlovlarni bekor qiladi.
- Ro‘yxatlardagi yaratish, biriktirish va tahrirlash formalari o‘ng panelda ochiladi. Saqlash muvaffaqiyatli tugagach panel yopiladi, ro‘yxat yangilanadi.

Filtrlar Laravel ruxsat tekshiruvidan o‘tgan joriy ro‘yxatga qo‘llanadi. Markaz va filialga kirishni API tekshiradi. Xodimlar va rollar bir xil `access` API javobining alohida ko‘rinishlaridan foydalanadi. Eski `/center-settings`, `/branches` va `/users` manzillari yangi sahifalarga o‘tadi va `center` parametrini saqlaydi.

## Xodim profili

**Sozlamalar → Xodimlar** bo‘limida ism, telefon, lavozim, ishga kirgan sana, izoh, profil rasmi va markazdagi faollik holati boshqariladi. Kompaniyalar, filiallar, rollar va shaxsiy ruxsatlar tanlangan markaz doirasida biriktiriladi. Markaz egasining yozuvi ro‘yxatda ko‘rinadi.

- Yangi xodim uchun login va kamida 12 belgili parol kiriting.
- Login va parolni shu markaz yaratgan va faqat shu markazda ishlatiladigan akkauntda o‘zgartirish mumkin. Parol almashtirilsa, avvalgi sessiyalar bekor qilinadi.
- Laravel’da ro‘yxat `GET /api/v1/centers/{center}/access` orqali olinadi. Yaratish `POST /users`, biriktirish `POST /users/attach` va tahrirlash `PUT /users/{member}` so‘rovlari tanlangan markaz prefiksi ostida ishlaydi.

### Xodimlar jadvali va kompaniya tanlovi

Jadvalda F.I.Sh., login, telefon, kompaniyalar, rollar, holat va amallar alohida ustunlarda chiqadi. Ustun sarlavhasini bosib saralash, **Filtr** orqali qidirish yoki markazdagi kompaniya bo‘yicha ajratish mumkin.

Xodim yaratish, biriktirish yoki tahrirlash panelidagi **Kompaniyalarni tanlash** orqali bir nechta yozuvni belgilang. Belgilangan kompaniyalar nomi maydon tepasida chiqadi. Tanlovni shu yerdan olib tashlash mumkin. Saqlashda ID’lar `company_ids` ro‘yxati sifatida yuboriladi. Backend faqat tanlangan markazga tegishli kompaniyalarni qabul qiladi.

## Kompaniyalar

**Sozlamalar → Kompaniyalar** ichida **Kompaniyalar** va **Filiallar** joylashadi. **Yangi kompaniya** alohida sahifada ochiladi. Direktor va bank ma’lumotlarini **Ko‘rish** orqali ochish mumkin. Markaz egasi ro‘yxatda hisob raqamining oxirgi to‘rt raqamini ko‘radi. To‘liq hisob raqami va pasport maydonlari markaz egasining batafsil ko‘rinishida mavjud.

Shahar yoki tuman tanlovi viloyatga bog‘liq. Saqlashda hududlar `region_id` va `locality_id` bilan yuboriladi. Har bir yangi filial uchun shu ish maydonidagi kompaniya tanlanadi. Avvalgi filiallarga kompaniyani tahrirlash orqali biriktirish mumkin.

Asosiy ofis va filial koordinatalari alohida saqlanadi. To‘g‘ri koordinatalar kiritilgach Yandex Maps vidjeti shu formaning ichida ochiladi. Kompaniya formasida PNG, JPEG yoki WebP logotipini yuklash, almashtirish va olib tashlash mumkin.

### Xodimni o‘chirish

Xodim qatoridagi **O‘chirish** tugmasi tasdiqlash modalini ochadi. **Bekor qilish** yoki Escape amalni bekor qiladi. Natija o‘ng yuqorida rangli bildirishnomada chiqadi.

`DELETE /api/v1/centers/{center}/users/{member}` xodim profilini va shu markazdagi biriktirishlarni olib tashlaydi. Faqat shu markaz yaratgan va shu markazda ishlatiladigan xodim akkaunti ham sessiyalari bilan o‘chiriladi. Boshqa markazdagi akkaunt va ruxsatlar saqlanadi.

## Tafsilot panellari va sonlar

Kompaniya va xodim qatoridagi **Ko‘rish** amali ikonali tafsilot panelini ochadi. Kompaniya hujjatlari va to‘liq hisob raqami API ularni foydalanuvchiga berganida ko‘rinadi. Xodim panelida profil, ish joyi, rollar, shaxsiy ruxsatlar va izoh ko‘rsatiladi.

Sozlamalar menyusi skrollda sarlavha ostida ko‘rinadi. Xodimlar soniga markaz egasi kirmaydi, filiallar soniga foydalanuvchi ko‘rishi mumkin bo‘lgan filiallar kiradi. Filtrlar hisoblagichlarga ta’sir qilmaydi. Sozlamalar hisoblagichlari `GET /api/v1/centers/{center}/settings-counts` orqali olinadi.
