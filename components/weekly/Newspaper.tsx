import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import type { Lang, SportsBox, WeeklyEdition, WeeklyStory } from '../../lib/weeklyEditions'

const text = {
  en: {
    title: 'The Roorkee Weekly', locale: 'en-IN', edition: 'Sunday edition', newsOf: 'News of',
    original: 'Read the original', also: 'Also reported', past: 'Past editions:', other: 'हिन्दी में पढ़ें',
    scoreboard: 'Scoreboard', results: 'Recent results', upcoming: 'Coming up', tbc: 'to be confirmed',
    gold: 'Gold and silver', weather: 'Roorkee: 7-day forecast', forecastFrom: 'Forecast as of', rain: 'rain', live: 'Latest forecast', disclaimer: 'Summaries are written by an AI assistant from the linked reports and may contain mistakes. Please check the original before relying on them.',
  },
  hi: {
    title: 'रुड़की साप्ताहिक', locale: 'hi-IN', edition: 'रविवार संस्करण', newsOf: 'समाचार',
    original: 'मूल खबर पढ़ें', also: 'ये खबरें भी', past: 'पिछले अंक:', other: 'Read in English',
    scoreboard: 'स्कोरबोर्ड', results: 'हाल के नतीजे', upcoming: 'आगामी मैच', tbc: 'पुष्टि बाकी',
    gold: 'सोना-चांदी भाव', weather: 'रुड़की: 7 दिन का मौसम', forecastFrom: 'पूर्वानुमान की तारीख', rain: 'वर्षा', live: 'ताज़ा पूर्वानुमान', disclaimer: 'ये सार एक AI सहायक ने लिंक की गई खबरों से तैयार किए हैं और इनमें गलती हो सकती है। भरोसा करने से पहले मूल खबर देखें।',
  },
}

const SITE = 'https://www.roorkee.org'

const longDate = (date: string, locale: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  })

const anchor = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '-')

// Letter spacing and drop caps break Devanagari, so they're English-only.
const spaced = (lang: Lang) => (lang === 'en' ? 'uppercase tracking-widest' : '')

function Scoreboard({ sports, lang }: { sports: SportsBox; lang: Lang }) {
  const t = text[lang]
  return (
    <aside className="mb-6 border-2 border-stone-900 p-4">
      <h3 className={`border-b border-stone-900 pb-1 text-center font-bold ${spaced(lang)}`}>{t.scoreboard}</h3>
      <div className="mt-3 grid gap-6 md:grid-cols-2">
        <div>
          <h4 className="mb-1 text-sm font-bold">{t.results}</h4>
          <ul>
            {sports.results.map((r) => (
              <li key={r.match} className="border-b border-stone-300 py-2 text-sm">
                <span className="block text-stone-500">{r.match}</span>
                <span className="block font-bold">{r.result}</span>
                {r.note && <span className="block">{r.note}</span>}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-1 text-sm font-bold">{t.upcoming}</h4>
          <table className="w-full text-sm">
            <tbody>
              {sports.upcoming.map((u) => (
                <tr key={`${u.date}-${u.match}`} className="border-b border-stone-300 align-top">
                  <td className="whitespace-nowrap py-2 pr-3 font-bold">{u.date}</td>
                  <td className="py-2">
                    {u.match}
                    <span className="block text-stone-500">{u.venue}{u.unconfirmed ? ` · ${t.tbc}` : ''}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </aside>
  )
}

function Story({ story, lead, lang }: { story: WeeklyStory; lang: Lang; lead?: boolean }) {
  return (
    <article className={lead ? 'mb-6' : 'mb-6 border-b border-stone-300 pb-5 md:break-inside-avoid'}>
      <h3 className={`font-bold leading-tight ${lead ? 'text-3xl md:text-4xl' : 'text-xl'}`}>{story.headline}</h3>
      <p className={`mt-1 text-xs text-stone-500 ${lang === 'en' ? 'uppercase tracking-wider' : ''}`}>{story.source} · {story.published}</p>
      <p className={`mt-2 text-justify leading-relaxed hyphens-auto ${lead ? 'md:columns-2 md:gap-8' : ''} ${lead && lang === 'en' ? 'first-letter:float-left first-letter:mr-2 first-letter:text-5xl first-letter:font-bold first-letter:leading-none' : ''}`}>
        {story.summary}
      </p>
      <a href={story.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm italic underline">
        {text[lang].original}
      </a>
    </article>
  )
}

type Props = {
  edition: WeeklyEdition;
  dates: string[];
  lang?: Lang;
  // Link to the same edition in the other language, if it exists.
  otherHref?: string | null;
}

export default function Newspaper({ edition, dates, lang = 'en', otherHref }: Props) {
  const t = text[lang]
  const base = lang === 'hi' ? '/weekly/hi' : '/weekly'
  return (
    <>
      <Head>
        <title>{`${t.title}, ${edition.period}`}</title>
        <meta name="description" content={`${t.title}: ${t.newsOf} ${edition.period}`} />
        {/* /weekly repeats the latest dated edition, so the dated address is canonical. */}
        <link rel="canonical" href={`${SITE}${base}/${edition.date}`} />
        {otherHref && <link rel="alternate" hrefLang="en" href={`${SITE}/weekly/${edition.date}`} />}
        {otherHref && <link rel="alternate" hrefLang="hi" href={`${SITE}/weekly/hi/${edition.date}`} />}
      </Head>
      <div lang={lang} className="bg-[#faf7ef] font-serif text-stone-900">
        {/* The header's text size buttons set --reader-scale. */}
        <div className="mx-auto max-w-6xl px-4 py-8" style={{ zoom: 'var(--reader-scale, 1)' }}>
          <header className="border-b-4 border-double border-stone-900 text-center">
            {otherHref && (
              <p className="text-right text-sm"><Link href={otherHref} className="underline">{t.other}</Link></p>
            )}
            <h1 className="text-4xl font-black md:text-6xl">{t.title}</h1>
            <p className={`mt-2 flex flex-wrap justify-between gap-2 border-t border-stone-900 py-1 text-sm ${lang === 'en' ? 'uppercase tracking-wider' : ''}`}>
              <span>{edition.label || t.edition}</span>
              <span>{longDate(edition.date, t.locale)}</span>
              <span>{t.newsOf} {edition.period}</span>
            </p>
          </header>

          <nav aria-label="Sections" className={`flex flex-wrap justify-center gap-x-6 gap-y-1 border-b border-stone-900 py-2 text-sm font-bold ${spaced(lang)}`}>
            {edition.sections.map((s) => <a key={s.name} href={`#${anchor(s.key || s.name)}`}>{s.name}</a>)}
          </nav>

          {edition.weather && (
            <aside className="mt-4 border border-stone-900 px-4 py-3 text-center">
              <h2 className={`text-sm font-bold ${spaced(lang)}`}>{t.weather}</h2>
              <ul className="mt-2 grid grid-cols-4 gap-3 md:grid-cols-7">
                {edition.weather.days.map((d) => (
                  <li key={d.date}>
                    <span className="block text-sm font-bold">{d.day}</span>
                    <span className="block text-xs text-stone-500">{d.date}</span>
                    <Image src={`https://openweathermap.org/img/wn/${d.icon}.png`} alt="" width={50} height={50} unoptimized className="mx-auto" />
                    <span className="block font-bold">{d.max}° <span className="font-normal text-stone-500">{d.min}°</span></span>
                    <span className="block text-xs">{d.summary}</span>
                    {d.rain >= 20 && <span className="block text-xs text-stone-500">{t.rain} {d.rain}%</span>}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-stone-500">
                {t.forecastFrom} {edition.weather.asOf} · <Link href="/weather/roorkee-in" className="underline">{t.live}</Link>
              </p>
            </aside>
          )}

          {edition.gold && (
            <aside className="mt-4 border border-stone-900 px-4 py-3 text-center">
              <h2 className={`text-sm font-bold ${spaced(lang)}`}>{t.gold} · {edition.gold.asOf}</h2>
              <dl className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4">
                {edition.gold.rates.map((r) => (
                  <div key={r.label}>
                    <dt className="text-xs text-stone-500">{r.label}</dt>
                    <dd className="text-xl font-bold">{r.price}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-xs text-stone-500">
                {edition.gold.note} <a href={edition.gold.url} target="_blank" rel="noopener noreferrer" className="underline">{edition.gold.source}</a>
              </p>
            </aside>
          )}

          {edition.sections.map((section, i) => {
            const [first, ...rest] = section.stories
            const hasLead = i === 0
            const stories = hasLead ? rest : section.stories
            return (
              <section key={section.name} id={anchor(section.key || section.name)} className="scroll-mt-24 pt-6">
                <h2 className={`mb-4 border-b-2 border-stone-900 text-lg font-bold ${spaced(lang)}`}>{section.name}</h2>
                {edition.sports && (section.key || section.name) === 'Sports' && <Scoreboard sports={edition.sports} lang={lang} />}
                {hasLead && first && <Story story={first} lead lang={lang} />}
                <div className={stories.length > 2 ? 'md:columns-2 lg:columns-3 md:gap-8' : 'md:columns-2 md:gap-8'}>
                  {stories.map((story) => <Story key={story.url} story={story} lang={lang} />)}
                </div>
              </section>
            )
          })}

          {edition.also?.length ? (
            <section className="pt-4">
              <h2 className={`mb-3 border-b-2 border-stone-900 text-lg font-bold ${spaced(lang)}`}>{t.also}</h2>
              <ul className="list-disc pl-5">
                {edition.also.map((item) => (
                  <li key={item.url}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="underline">{item.headline}</a>
                    <span className="text-sm text-stone-500"> · {item.source}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <footer className="mt-8 border-t-4 border-double border-stone-900 pt-3 text-sm">
            <p>{t.disclaimer}</p>
            {dates.length > 1 && (
              <p className="mt-2">
                {t.past} {dates.filter((d) => d !== edition.date).map((d) => (
                  <Link key={d} href={`${base}/${d}`} className="mr-3 underline">{d}</Link>
                ))}
              </p>
            )}
          </footer>
        </div>
      </div>
    </>
  )
}
