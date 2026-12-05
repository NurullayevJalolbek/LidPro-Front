# CRM sozlamalari va filtrlar

Asosiy sidebar’dagi **Sozlamalar** ikonkasi `/settings` sahifasini ochadi. Markazga berilgan ruxsatlarga qarab shu bo‘lim ichida quyidagi sahifalar chiqadi.

| Bo‘lim | Manzil | Qayerdan boshlash kerak |
| --- | --- | --- |
| O‘quv markazi | `/settings` | Markaz nomi va telefonini yangilang. |
| Filiallar | `/settings/branches` | **Filial qo‘shish** orqali yozuv yarating yoki ro‘yxatdagi **Tahrirlash** tugmasini bosing. |
| Foydalanuvchilar | `/settings/users` | Yangi foydalanuvchi yarating yoki mavjud loginni biriktiring. **Ruxsatlarni sozlash** orqali filial, rol va shaxsiy ruxsatlarni belgilang. |
| Rollar va ruxsatlar | `/settings/roles` | Avval rol yarating va unga kerakli ruxsatlarni belgilang. So‘ng ushbu rolni **Foydalanuvchilar** bo‘limida biriktiring. |

Bir nechta markazga kirish huquqi bo‘lsa, markaz tanlovi ichki menyu ostida chiqadi. Bitta markaz bo‘lsa, uning nomi ko‘rsatiladi. Ichki menyu sahifalar o‘rtasida tanlangan markazni tegishli ruxsat mavjud bo‘lganda saqlaydi.

## Filtr va amallar

- Filiallarda nom, manzil, telefon va faollik holati bo‘yicha filtr bor.
- Foydalanuvchilarda ism, login, telefon, holat, rol va filial bo‘yicha filtr bor.
- Rollarda nom va ruxsat bo‘yicha filtr bor.
- **Filtr** bosilganda o‘ng panel ochiladi. **Qo‘llash** ro‘yxatni yangilaydi, **Tozalash** faol filtrlarni olib tashlaydi. Yopish tugmasi, Escape yoki panel tashqarisini bosish qo‘llanmagan tanlovlarni bekor qiladi.
- Ro‘yxatlardagi yaratish, biriktirish va tahrirlash formalari o‘ng panelda ochiladi. Saqlash muvaffaqiyatli tugagach panel yopiladi, ro‘yxat yangilanadi.

Filtrlar Laravel ruxsat tekshiruvidan o‘tgan joriy ro‘yxatga qo‘llanadi. Markaz va filialga kirishni API tekshiradi. Foydalanuvchilar va rollar bir xil `access` API javobining alohida ko‘rinishlaridan foydalanadi. Eski `/center-settings`, `/branches` va `/users` manzillari yangi sahifalarga o‘tadi va `center` parametrini saqlaydi.
