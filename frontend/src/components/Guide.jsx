import { useState } from 'react'

const categories = [
  { name: 'All', image: '/car-care-logo.png', alt: 'Car Care Guide car silhouette' },
  { name: 'Engine Care', image: '/images/guide/engine-oil-check.webp', alt: 'Engine oil dipstick check' },
  { name: 'Tires', image: '/images/guide/tire-tread.webp', alt: 'Close-up of tire tread' },
  { name: 'Dashboard', image: '/images/guide/dashboard-warning.webp', alt: 'Dashboard warning lights' },
  { name: 'Brakes', image: '/images/guide/brake-system.webp', alt: 'Brake disc and caliper' },
  { name: 'Battery', image: '/images/guide/car-battery.webp', alt: 'Car battery' },
  { name: 'General', image: '/images/guide/maintenance-calendar.webp', alt: 'Vehicle maintenance calendar' },
]

const articles = [
  {
    id: 1,
    category: 'Engine Care',
    image: '/images/guide/engine-oil-check.webp',
    imageAlt: 'Checking engine oil with a dipstick',
    title: 'How to Check Your Engine Oil',
    description: 'Learn how to check your engine oil level and recognize when it needs attention.',
    readTime: '3 min read',
    steps: [
      'Park your car on level ground and switch off the engine.',
      'Allow the oil to settle, following the instructions in your vehicle manual.',
      'Locate the engine oil dipstick and pull it out.',
      'Wipe the dipstick clean, insert it fully again, and pull it out to check the level.',
      'Make sure the oil level is between the minimum and maximum marks.',
      'If the level is low, use only the oil specification recommended by your manufacturer. Add small amounts and recheck.',
    ],
    reminder: 'Never overfill your engine with oil. If a red oil-pressure warning appears, safely stop and switch off the engine.',
  },
  {
    id: 2,
    category: 'Engine Care',
    image: '/images/guide/engine-oil-change.webp',
    imageAlt: 'Fresh engine oil being poured into an engine',
    title: 'When Should You Change Engine Oil?',
    description: 'Understand why engine oil changes matter and how to follow the correct service schedule.',
    readTime: '4 min read',
    steps: [
      'Check your owner’s manual for the recommended oil change interval.',
      'Consider both mileage and time, since some schedules use whichever comes first.',
      'Use the oil grade and specification recommended for your vehicle.',
      'Keep a record of every oil change and its date.',
      'Check for leaks or unusual engine noises and have concerns inspected.',
    ],
    reminder: 'Oil change intervals differ between vehicles, engines, and driving conditions. Do not rely on one universal interval.',
  },
  {
    id: 3,
    category: 'Tires',
    image: '/images/guide/tire-pressure.webp',
    imageAlt: 'A tire pressure gauge checking a vehicle tire',
    title: 'Understanding Tire Pressure',
    description: 'Learn how properly inflated tires help with handling, safety, and tire life.',
    readTime: '3 min read',
    steps: [
      'Find your recommended tire pressure on the driver-side door sticker or owner’s manual.',
      'Check tire pressure when the tires are cold.',
      'Remove the valve cap and attach a reliable tire pressure gauge.',
      'Compare the reading with the manufacturer’s recommendation.',
      'Add or release air as necessary, then check again.',
      'Repeat for all tires and check the spare if your vehicle has one.',
    ],
    reminder: 'Do not use the maximum pressure printed on the tire sidewall as your normal target. Use the vehicle manufacturer’s recommended pressure.',
  },
  {
    id: 4,
    category: 'Tires',
    image: '/images/guide/tire-tread.webp',
    imageAlt: 'Close-up view of tire tread condition',
    title: 'Recognizing Tire Wear',
    description: 'Identify common tire problems before they become serious.',
    readTime: '3 min read',
    steps: [
      'Look for uneven wear across the tire surface.',
      'Inspect the tread for excessive wear or damage.',
      'Check for cuts, cracks, bulges, or exposed cords.',
      'Pay attention to unusual vibration while driving.',
      'Have damaged or excessively worn tires checked by a qualified tire professional.',
    ],
    reminder: 'Never continue using a tire with a visible bulge, exposed cords, or serious damage.',
  },
  {
    id: 5,
    category: 'Dashboard',
    image: '/images/guide/dashboard-warning.webp',
    imageAlt: 'Illuminated dashboard warning indicators',
    title: 'Understanding Dashboard Warning Lights',
    description: 'Learn why your vehicle uses warning indicators and when to take action.',
    readTime: '4 min read',
    steps: [
      'Identify the warning symbol appearing on your dashboard.',
      'Consult your owner’s manual to understand what that specific warning means.',
      'Treat red oil-pressure and engine-temperature warnings as urgent.',
      'If a serious warning appears, pull over safely and switch off the engine when instructed.',
      'Arrange a professional inspection instead of ignoring persistent warnings.',
    ],
    reminder: 'A flashing check-engine light can indicate a serious engine problem. Reduce load, stop safely, and arrange prompt inspection.',
  },
  {
    id: 6,
    category: 'Brakes',
    image: '/images/guide/brake-system.webp',
    imageAlt: 'Close-up of a vehicle brake disc and red caliper',
    title: 'Recognizing Brake Problems',
    description: 'Understand the warning signs that your braking system needs attention.',
    readTime: '4 min read',
    steps: [
      'Listen for unusual squealing or grinding sounds when braking.',
      'Notice whether the steering wheel or vehicle vibrates while braking.',
      'Pay attention if the brake pedal feels unusually soft or sinks.',
      'Watch for brake warning indicators on the dashboard.',
      'Have unusual brake behavior inspected by a qualified mechanic.',
    ],
    reminder: 'If braking performance is reduced or the brake pedal behaves abnormally, stop driving when safe and arrange professional assistance.',
  },
  {
    id: 7,
    category: 'Battery',
    image: '/images/guide/car-battery.webp',
    imageAlt: 'Car battery with terminals and connectors',
    title: 'Basic Car Battery Care',
    description: 'Understand common battery warning signs and simple inspection habits.',
    readTime: '3 min read',
    steps: [
      'Notice if your engine takes longer than usual to start.',
      'Check for visible corrosion or damaged battery connections without touching them.',
      'Keep the battery area clean and secure.',
      'Have the battery and charging system tested when warning signs appear.',
      'Follow your owner’s manual when jump-starting or replacing a battery.',
    ],
    reminder: 'Never handle a swollen, cracked, or leaking battery. Keep clear of high-voltage components in hybrid and electric vehicles.',
  },
  {
    id: 8,
    category: 'General',
    image: '/images/guide/maintenance-calendar.webp',
    imageAlt: 'Maintenance calendar with a marked service date and car key',
    title: 'Following Your Maintenance Schedule',
    description: 'Build good maintenance habits and keep your vehicle service records organized.',
    readTime: '3 min read',
    steps: [
      'Keep your vehicle owner’s manual accessible.',
      'Follow the manufacturer’s recommended service intervals.',
      'Record the date and type of every maintenance activity.',
      'Keep service receipts and notes when possible.',
      'Review your upcoming maintenance reminders regularly.',
    ],
    reminder: 'A consistent maintenance history helps you remember past services and plan future inspections.',
  },
]

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  )
}

export default function Guide() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [expandedArticle, setExpandedArticle] = useState(null)

  const filteredArticles = articles.filter((article) => {
    const matchesCategory = category === 'All' || article.category === category
    const searchText = search.toLowerCase().trim()
    const matchesSearch =
      !searchText ||
      article.title.toLowerCase().includes(searchText) ||
      article.description.toLowerCase().includes(searchText) ||
      article.category.toLowerCase().includes(searchText)

    return matchesCategory && matchesSearch
  })

  function changeCategory(nextCategory) {
    setCategory(nextCategory)
    setExpandedArticle(null)
  }

  return (
    <div className="space-y-7">
      <section className="ccg-guide-hero relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-rose-950 p-6 text-white shadow-lg sm:p-9 lg:p-10">
        <div className="relative z-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-rose-400/30 bg-rose-500/20 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-rose-200">
              Learn the basics
            </span>
            <h2 className="mt-4 max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              A little car knowledge goes a long way.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              New to car ownership? Explore beginner-friendly guides that help you understand your vehicle and build better maintenance habits.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-white">
                8 Beginner Guides
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-white">
                Easy to Understand
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-white">
                Learn at Your Own Pace
              </span>
            </div>
          </div>

          <div className="shrink-0 self-center">
            <img
              src="/car-care-logo.png"
              alt="Car Care Guide logo"
              className="h-32 w-32 object-contain drop-shadow-2xl sm:h-40 sm:w-40 lg:h-48 lg:w-48"
            />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="ccg-guide-stripe pointer-events-none absolute right-0 top-0 h-full w-1/3 opacity-20"
        />
      </section>

      <section>
        <label htmlFor="guide-search" className="text-sm font-semibold text-slate-700">
          Find a car care topic
        </label>
        <div className="relative mt-2">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <SearchIcon />
          </span>
          <input
            id="guide-search"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setExpandedArticle(null)
            }}
            placeholder="Search engine oil, tires, brakes..."
            className="ccg-guide-search w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900">Browse by category</h3>
          <span className="text-xs text-slate-500">Choose a topic</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-7">
          {categories.map((item) => {
            const isActive = category === item.name
            return (
              <button
                key={item.name}
                type="button"
                aria-pressed={isActive}
                onClick={() => changeCategory(item.name)}
                className={`group flex min-w-0 items-center gap-2 rounded-2xl border p-2 text-left transition sm:flex-col sm:items-stretch sm:gap-0 sm:p-2 ${
                  isActive
                    ? 'ccg-guide-category-active border-transparent text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-sm'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  className="h-12 w-14 shrink-0 rounded-xl object-cover sm:h-16 sm:w-full"
                  style={item.name === 'All' ? { objectFit: 'contain', background: 'rgba(255,255,255,.12)' } : undefined}
                />
                <span className="truncate text-xs font-bold sm:mt-2 sm:text-center">{item.name}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight text-slate-900">Explore Car Care Articles</h3>
            <p className="mt-1 text-xs text-slate-500">Practical guides for everyday vehicle care</p>
          </div>
          <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
            {filteredArticles.length} {filteredArticles.length === 1 ? 'Article' : 'Articles'}
          </span>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center sm:flex-row sm:text-left">
            <img src="/car-care-logo.png" alt="Car Care Guide logo" className="h-20 w-20 object-contain opacity-70" />
            <div>
              <h4 className="font-bold text-slate-900">No articles found</h4>
              <p className="mt-1 text-sm text-slate-500">Try another search term or category.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                  setExpandedArticle(null)
                }}
                className="mt-3 text-sm font-bold text-rose-700 transition hover:text-blue-700"
              >
                Clear filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filteredArticles.map((article) => {
              const isExpanded = expandedArticle === article.id
              return (
                <article
                  key={article.id}
                  className="ccg-guide-article overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[minmax(135px,0.82fr)_minmax(0,1.18fr)]">
                    <div className="relative min-h-44 overflow-hidden sm:min-h-52">
                      <img
                        src={article.image}
                        alt={article.imageAlt}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full border border-white/40 bg-slate-950/70 px-3 py-1 text-[10px] font-bold text-white backdrop-blur">
                        {article.category}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col p-4 sm:p-5">
                      <div>
                        <h4 className="text-lg font-extrabold leading-snug text-slate-900">
                          {article.title}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                          {article.description}
                        </p>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:mt-5">
                        <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                          <img src={article.image} alt="" aria-hidden="true" className="h-5 w-5 rounded object-cover" />
                          {article.readTime}
                        </span>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={`guide-article-${article.id}`}
                          onClick={() => setExpandedArticle(isExpanded ? null : article.id)}
                          className="ccg-guide-action rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:shadow-md"
                        >
                          {isExpanded ? 'Close Guide' : 'Read Guide'}
                          <span aria-hidden="true" className="ml-2">{isExpanded ? '−' : '→'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div id={`guide-article-${article.id}`} className="border-t border-slate-200 bg-slate-50/90 p-5 sm:p-6">
                      <div className="flex items-center gap-3">
                        <img src={article.image} alt="" aria-hidden="true" className="h-12 w-12 rounded-xl object-cover" />
                        <div>
                          <h5 className="font-extrabold text-slate-900">Step-by-step guide</h5>
                          <p className="mt-0.5 text-xs text-slate-500">Follow these simple checks in order.</p>
                        </div>
                      </div>
                      <ol className="mt-5 space-y-4">
                        {article.steps.map((step, index) => (
                          <li key={index} className="flex items-start gap-3">
                            <span className="ccg-guide-step flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white">
                              {index + 1}
                            </span>
                            <p className="pt-1 text-sm leading-relaxed text-slate-600">{step}</p>
                          </li>
                        ))}
                      </ol>
                      <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50/80 p-4">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-rose-800">Important Reminder</p>
                        <p className="mt-2 text-sm leading-relaxed text-rose-950">{article.reminder}</p>
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="flex items-start gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <img
          src="/images/guide/maintenance-calendar.webp"
          alt="Maintenance calendar and car key"
          loading="lazy"
          className="h-20 w-24 shrink-0 rounded-xl object-cover sm:h-24 sm:w-32"
        />
        <div className="min-w-0">
          <h3 className="font-extrabold text-slate-900">A note for every car owner</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            These articles are introductory educational guides. Always follow your vehicle manufacturer's manual. For complicated repairs, damaged components, or safety-related problems, seek help from a qualified automotive professional.
          </p>
        </div>
      </section>
    </div>
  )
}
