import { CrmIcon, type CrmIconName } from "@/components/ui/crm-icon";

type Tone = "blue" | "green" | "purple" | "amber";

const metrics = [
  { label: "Yangi lidlar", value: "128", change: "+12%", icon: "leads", tone: "blue" },
  { label: "Yangi o‘quvchilar", value: "36", change: "+8%", icon: "students", tone: "purple" },
  { label: "Jami to‘lovlar", value: "86 450 000", unit: "UZS", change: "+14%", icon: "payments", tone: "green" },
  { label: "O‘rtacha davomat", value: "94%", change: "+3 foiz bandi", icon: "calendar", tone: "amber" },
] satisfies { label: string; value: string; unit?: string; change: string; icon: CrmIconName; tone: Tone }[];

const days = [
  { label: "Du", date: "30-noyabr", leads: 12, students: 3 },
  { label: "Se", date: "1-dekabr", leads: 16, students: 4 },
  { label: "Ch", date: "2-dekabr", leads: 19, students: 5 },
  { label: "Pa", date: "3-dekabr", leads: 17, students: 6 },
  { label: "Ju", date: "4-dekabr", leads: 26, students: 8 },
  { label: "Sh", date: "5-dekabr", leads: 21, students: 6 },
  { label: "Ya", date: "6-dekabr", leads: 17, students: 4 },
];

const current = [
  { label: "Jami o‘quvchilar", value: "312", icon: "students", tone: "purple" },
  { label: "Faol guruhlar", value: "18", icon: "groups", tone: "blue" },
  { label: "O‘qituvchilar", value: "14", icon: "team", tone: "green" },
  { label: "Qoldiq qarzdorlik", value: "12 800 000 UZS", icon: "wallet", tone: "amber" },
] satisfies { label: string; value: string; icon: CrmIconName; tone: Tone }[];

const activity = [
  { title: "To‘lov qabul qilindi", detail: "Ingliz tili · A2 guruhi", time: "6-dekabr, 11:24", icon: "payments", tone: "green" },
  { title: "Yangi o‘quvchi ro‘yxatga olindi", detail: "Matematika · Boshlang‘ich guruh", time: "6-dekabr, 10:18", icon: "students", tone: "purple" },
  { title: "Yangi lid qo‘shildi", detail: "Ingliz tili · Sayt orqali", time: "6-dekabr, 09:46", icon: "leads", tone: "blue" },
] satisfies { title: string; detail: string; time: string; icon: CrmIconName; tone: Tone }[];

export function DashboardOverview() {
  return (
    <main className="crm-content mx-auto grid max-w-[1560px] gap-5 sm:gap-6">
      <section className="crm-hero" aria-labelledby="overview-title">
        <div className="relative">
          <p className="crm-sample"><span />Namuna ma’lumotlari</p>
          <h2 id="overview-title" className="mt-3 text-[clamp(1.6rem,4vw,2.45rem)] leading-tight font-bold tracking-[-.045em]">
            Umumiy statistika
          </h2>
          <p className="crm-hero-copy mt-1.5 text-sm">O‘quv markazining qabul, to‘lov va davomat ko‘rsatkichlari.</p>
        </div>
        <div className="crm-date">
          <span className="crm-date-icon"><CrmIcon name="calendar" /></span>
          <div className="relative">
            <p className="crm-hero-copy text-xs">Hisobot davri</p>
            <p className="mt-0.5 text-sm font-semibold">30 noyabr – 6 dekabr 2026</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="metrics-title">
        <h2 id="metrics-title" className="mb-3 text-base font-semibold">Davr ko‘rsatkichlari</h2>
        <div className="crm-metrics grid gap-3.5">
          {metrics.map(({ label, value, unit, change, icon, tone }) => (
            <article key={label} className="crm-panel crm-metric min-w-0" data-tone={tone}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="crm-muted min-w-0 pt-1 text-sm leading-snug font-medium">{label}</h3>
                <span className="crm-tile-icon"><CrmIcon name={icon} /></span>
              </div>
              <p className="crm-metric-value mt-2 font-bold tracking-[-.035em] tabular-nums">
                {value}{unit && <span className="crm-muted ml-1 inline-block text-xs font-semibold tracking-normal">{unit}</span>}
              </p>
              <p className="crm-trend mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
                <CrmIcon name="up" className="size-3.5" />
                <strong>{change}</strong>
                <span className="crm-muted">avvalgi davrga nisbatan</span>
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="crm-insights grid gap-4">
        <section className="crm-panel crm-insight min-w-0" aria-labelledby="chart-title">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div>
              <h2 id="chart-title" className="text-base font-semibold sm:text-lg">Qabul dinamikasi</h2>
              <p className="crm-muted mt-1 text-sm">Kunlik lidlar va yangi o‘quvchilar</p>
            </div>
            <ul className="crm-muted flex flex-wrap items-center gap-x-4 gap-y-2 text-xs" aria-label="Diagramma belgilari">
              <li className="flex items-center gap-1.5"><span className="crm-key crm-key-leads" />Lidlar</li>
              <li className="flex items-center gap-1.5"><span className="crm-key crm-key-students" />O‘quvchilar</li>
            </ul>
          </div>
          <div className="crm-chart mt-5">
            <div className="crm-chart-labels crm-muted" aria-hidden="true">
              <span>30</span><span>20</span><span>10</span><span>0</span>
            </div>
            <ul className="crm-plot" aria-label="30 noyabrdan 6 dekabrgacha kunlik qabul">
              {days.map(({ label, date, leads, students }) => (
                <li key={label} className="crm-chart-day" aria-label={`${date}, ${leads} ta lid, ${students} ta o‘quvchi`}>
                  <div className="crm-chart-bars" aria-hidden="true">
                    <span className="crm-bar crm-key-leads" style={{ height: `${leads / 30 * 100}%` }} />
                    <span className="crm-bar crm-key-students" style={{ height: `${students / 30 * 100}%` }} />
                  </div>
                  <span className="crm-day-label crm-muted" aria-hidden="true">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="crm-panel crm-insight" aria-labelledby="state-title">
          <h2 id="state-title" className="text-base font-semibold sm:text-lg">Joriy holat</h2>
          <dl className="crm-current mt-3">
            {current.map(({ label, value, icon, tone }) => (
              <div key={label} className="crm-current-row" data-tone={tone}>
                <dt className="crm-muted flex min-w-0 items-center gap-3 text-sm">
                  <span className="crm-tile-icon"><CrmIcon name={icon} className="size-4" /></span>
                  <span>{label}</span>
                </dt>
                <dd className="text-right text-sm font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="crm-panel crm-insight" aria-labelledby="activity-title">
        <h2 id="activity-title" className="text-base font-semibold sm:text-lg">So‘nggi faollik</h2>
        <ul className="crm-activity mt-2">
          {activity.map(({ title, detail, time, icon, tone }) => (
            <li key={title} data-tone={tone}>
              <span className="crm-tile-icon"><CrmIcon name={icon} className="size-4" /></span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{title}</p>
                <p className="crm-muted mt-0.5 text-xs">{detail}</p>
              </div>
              <span className="crm-muted crm-activity-time text-xs">{time}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
