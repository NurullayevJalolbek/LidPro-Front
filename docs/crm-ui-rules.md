# LidPro-Front — Mijozlar CRM UI va Layout Qoidalari

Ushbu qoidalar mijozlar ishlatadigan CRM interfeysining vizual uslubi va layout tuzilishini belgilaydi. Yangi CRM sahifa yoki modul yaratishda quyidagilarga qat’iy amal qil:

## 1. Sidebar qoidasi (Har doim yopiq / ixcham rejim)
- Chap sidebar **har doim yopiq (collapsed / icon-only)** holatda tursin — kengayib asosiy kontentni siqib qo‘ymasin.
- Sidebar ichida faqat ixcham navigatsiya ikonkalar (va kerak bo‘lsa hover/tooltip yoki sub-menu popover) bo‘lsin.
- Mobil ekranda esa standart drawer/bottom yoki ixcham navigatsiya orqali ishlasin, lekin desktop CRM layoutda sidebar doim ixcham ustun ko‘rinishida qolsin.

## 2. Vizual uslub va rang palitrasi
- To‘q (dark) CRM uslubida: chuqur to‘q fon, yarim shaffof/to‘q kulrang-ko‘k kartochkalar, yumshoq border va baland kontrastli oq/och matnlar.
- Yuqori sarlavha / asosiy ko‘rsatkich bannerlarida ko‘k-binafsha gradient va mayin dekorativ fon elementlaridan foydalanish mumkin.
- Metrika kartochkalari: yuqori qismda kichik sarlavha + o‘ngda kichik ikonka badge, pastda yirik, aniq o‘qiladigan raqam yoki valyuta (`UZS`).

## 3. Header va boshqaruv bloklari
- Yuqori `Header` panelida: chapda brend ikonkasi va sahifa nomi (masalan, *Boshqaruv paneli*), o‘ngda til almashtirgich (`UZ`), bildirishnoma belgisi, dark/light tema tugmasi va foydalanuvchi avatari.
- Tez-tez ishlatiladigan menyular asosiy sidebar’da turadi. Kompaniyalar, filiallar, xodimlar, lavozimlar va rollar bitta **Sozlamalar** bo‘limining ichki menyusiga joylanadi.
- Filtr qo‘llanadigan ro‘yxat sarlavhasi yonida **Filtr** tugmasi bo‘ladi. Filtr paneli dastlab yopiq va tugma bosilganda o‘ngdan modal sifatida ochiladi. **Qo‘llash** tanlovlarni ishga tushiradi, **Tozalash** esa ro‘yxatni dastlabki holatga qaytaradi.
- Ro‘yxatdagi yaratish va tahrirlash formalarini tegishli amal bosilganda o‘ng panelda ko‘rsat. Bitta yozuvni tahrirlaydigan sozlamalar sahifasi, masalan markaz profili, formani sahifaning o‘zida ko‘rsatishi mumkin. Kompaniyaning bank, aloqa va hujjat maydonlari alohida yaratish va tahrirlash sahifalarida guruhlanadi.

- O‘chirish amali tasdiqlash modalidan keyin bajariladi. Natija o‘ng yuqoridagi bildirishnomada ko‘rsatiladi.

- Majburiy maydon labelidan keyin qizil yulduzcha ko‘rsatiladi.
- Har bir ma’lumot jadvalining birinchi ustuni tartib raqami (#). Raqamlar joriy saralash va filtr tartibida hisoblanadi, sahifalangan jadvallarda keyingi sahifada davom etadi.
- Bo‘sh ro‘yxatda kontent markazida bo‘limga mos ikonka va matn ko‘rsatiladi. Filtr natija bermasa, shu joyda filtrni tozalash amali chiqadi.

- Sozlamalar ichki menyusi sahifa skrollanganda header ostida ko‘rinadi. Bo‘lim hisoblagichlari tanlangan ish maydonidagi ruxsat etilgan yozuvlar sonini ko‘rsatadi.
- Checkbox va select maydonlari CRM bo‘ylab bir xil uslubda. Qidiriladigan ko‘p qiymatli tanlovlarda tanlangan qiymatlar maydon tepasida turadi.

## 4. Arxitektura mosligi
- Layout, Sidebar va Header komponentlarini `/Users/jalolbeknurullayev/lidpro-front/docs/architecture.md` ga muvofiq `src/components/layouts/` va `src/features/<modul>/components/` ichiga joylashtir.
- Ma’lumotlarni backend API orqali ulashda `/Users/jalolbeknurullayev/lidpro-front/docs/fullstack-sync.md` qoidalariga amal qil.
