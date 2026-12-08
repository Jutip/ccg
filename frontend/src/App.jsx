import { useEffect, useState } from 'react'
import Auth from './components/Auth.jsx'
import Garage from './components/Garage.jsx'
import Maintenance from './components/Maintenance.jsx'
import Guide from './components/Guide.jsx'
import { apiRequest } from './services/api.js'

const navigation = [
  { name: 'Dashboard', icon: '▦' },
  { name: 'My Garage', icon: '🚗' },
  { name: 'Maintenance', icon: '🔧' },
  { name: 'Car Care Guide', icon: '✦' },
]


function StatCard({ item }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-slate-500">{item.label}</div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${item.color}`}>{item.icon}</div>
      </div>
      <div className="mt-4 text-3xl font-bold tracking-tight text-slate-900">{item.value}</div>
      <p className="mt-1 text-xs text-slate-400">{item.description}</p>
    </div>
  )
}


function formatDate(dateValue) {
  if (!dateValue) return 'Not scheduled'

  const date = new Date(`${dateValue}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return dateValue
  }

  return date.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getStatusClasses(status) {
  const styles = {
    Upcoming: 'bg-emerald-50 text-emerald-700',
    Overdue: 'bg-red-50 text-red-700',
    'Due Today': 'bg-amber-50 text-amber-700',
  }

  return styles[status] ?? 'bg-slate-100 text-slate-600'
}


function App() {
  const [activePage, setActivePage] = useState('Dashboard')

  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [logoutError, setLogoutError] = useState('')  
  const [dashboardData, setDashboardData] = useState(null)
  const [vehicles, setVehicles] = useState([])
  const [dashboardLoading, setDashboardLoading] = useState(false)
  const [dashboardError, setDashboardError] = useState('')
  const [refreshDashboard, setRefreshDashboard] = useState(0)

  const userId = user?.user_id

  useEffect(() => {
    if (!userId) {
      setDashboardData(null)
      setVehicles([])
      setDashboardLoading(false)
      return
    }

    let cancelled = false

    async function loadDashboard() {
      setDashboardLoading(true)
      setDashboardError('')

      try {
        // Retrieve dashboard summary and vehicle list
        const [summaryResult, vehicleResult] = await Promise.all([
          apiRequest('dashboard/summary.php'),
          apiRequest('vehicles/read.php'),
        ])

        if (!cancelled) {
          setDashboardData(summaryResult)
          setVehicles(vehicleResult.vehicles ?? [])
        }

      } catch (error) {
        if (!cancelled) {
          setDashboardError(error.message)
        }

      } finally {
        if (!cancelled) {
          setDashboardLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      cancelled = true
    }

  }, [userId, refreshDashboard])

  useEffect(() => {
    let cancelled = false

    apiRequest('auth/me.php', {
      method: 'GET',
    })
      .then((result) => {
        if (!cancelled) {
          setUser(result.user)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCheckingSession(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleLogout() {
    setLogoutError('')


    try {
      await apiRequest('auth/logout.php', {
        method: 'POST',
      })

      setUser(null)
      setActivePage('Dashboard')

    } catch (error) {
      setLogoutError(error.message)
    }
  }

  const summary = dashboardData?.summary ?? {}
  const reminders = dashboardData?.maintenance_reminders ?? []
  const recentMaintenance = dashboardData?.recent_maintenance ?? []
  const statistics = [
    {
      label: 'My Vehicles',
      value: String(summary.total_vehicles ?? 0).padStart(2, '0'),
      description: 'Registered vehicles',
      icon: '🚗',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Maintenance Records',
      value: String(summary.total_maintenance_records ?? 0).padStart(2, '0'),
      description: 'Recorded services',
      icon: '▤',
      color: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Upcoming',
      value: String(summary.upcoming_maintenance ?? 0).padStart(2, '0'),
      description: 'Scheduled services',
      icon: '◷',
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Overdue',
      value: String(summary.overdue_maintenance ?? 0).padStart(2, '0'),
      description: 'Needs attention',
      icon: '!',
      color: 'bg-orange-50 text-orange-600',
    },
  ]

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Checking your session...
      </div>
    )
  }

  if (!user) {
    return <Auth onAuthenticated={setUser} />
  }


  return (
    <div className="ccg-shell min-h-screen bg-slate-100 text-slate-900">
      <aside className="ccg-sidebar bg-slate-950 px-5 py-6 text-white lg:fixed lg:inset-y-0 lg:w-64">
        <div className="flex items-center gap-3">
          <div className="ccg-logo-frame flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl p-1.5">
            <img
              src="/car-care-logo.png"
              alt="Car Care Guide car logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <h1 className="font-extrabold tracking-wide">CAR CARE</h1>
            <p className="text-xs tracking-widest text-emerald-400">GUIDE</p>
          </div>
        </div>
        <div className="mb-3 mt-10 text-xs font-semibold uppercase tracking-widest text-slate-500">Main Menu</div>

        <nav className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1">
          {navigation.map((item) => {
            const isActive = activePage === item.name
            return (
              <button
                key={item.name}
                onClick={() => {
                      setActivePage(item.name)

                      if (item.name === 'Dashboard') {
                        setRefreshDashboard((previous) => previous + 1)
                      }
                    }}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="mt-10 hidden rounded-2xl border border-slate-800 bg-slate-900 p-4 lg:block">
          <div className="text-2xl">🛠️</div>
          <p className="mt-3 text-sm font-semibold">Learn to care for your car.</p>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">Small maintenance habits can help keep your vehicle in good shape.</p>
        </div>
        <div className="mt-10 hidden border-t border-slate-800 pt-5 text-xs text-slate-500 lg:block">Car Care Guide © 2026</div>
      </aside>

      <main className="min-w-0 lg:ml-64">
        
<header className="ccg-header border-b border-slate-200 bg-white px-5 py-4 sm:px-8">

  <div className="flex items-center justify-between">

    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
        Car Care Guide
      </p>

      <h2 className="mt-1 text-lg font-bold text-slate-900">
        {activePage}
      </h2>
    </div>

    <div className="flex items-center gap-3">

      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold">
          {user.full_name}
        </p>

        <p className="text-xs text-slate-400">
          Vehicle Owner
        </p>
      </div>

      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
        {user.full_name
          .split(' ')
          .filter(Boolean)
          .map((part) => part[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()}
      </div>

      <button
        onClick={handleLogout}
        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-300 hover:text-red-600"
      >
        Sign Out
      </button>

    </div>

  </div>

  {logoutError && (
    <p role="alert" className="mt-2 text-xs text-red-600">
      {logoutError}
    </p>
  )}

</header>


        <div className="mx-auto max-w-7xl p-5 sm:p-8">

          {dashboardLoading && (
            <div className="mb-5 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
              Loading your garage and maintenance information...
            </div>
          )}

          {dashboardError && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <span>{dashboardError}</span>

              <button
                onClick={() => setRefreshDashboard((value) => value + 1)}
                className="font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          {activePage === 'Dashboard' ? (
            <>
              <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium text-emerald-600">YOUR VEHICLE OVERVIEW</p>
                  <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Welcome back, {user.full_name.split(' ')[0]}!</h2>
                  <p className="mt-2 text-sm text-slate-500">Keep your vehicle healthy, one maintenance at a time.</p>
                </div>
                <div className="w-fit rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">● Your garage is active</div>
              </section>

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statistics.map((item) => (
                  <StatCard key={item.label} item={item} />
                ))}
              </section>

              
              <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-5">

                <div className="xl:col-span-3">

                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold">My Garage</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Your registered vehicles
                      </p>
                    </div>

                    <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
                      {vehicles.length} {vehicles.length === 1 ? 'Vehicle' : 'Vehicles'}
                    </span>
                  </div>

              {dashboardLoading ? (
                <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">
                  Loading vehicles...
                </p>
              ) : vehicles.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <div className="text-4xl">🚗</div>
                  <p className="mt-3 font-bold">Your garage is empty</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Add your first vehicle to get started.
                  </p>
                </div>
              ) : (

                <div className="space-y-4">

                  {vehicles.map((vehicle) => (
                    <div
                      key={vehicle.vehicle_id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >

                      <div className="flex min-h-36 items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950">
                        <div className="text-center">
                          <div className="text-7xl">🚘</div>
                          <p className="mt-3 text-xs font-semibold tracking-widest text-emerald-400">
                            YOUR PERSONAL GARAGE
                          </p>
                        </div>
                      </div>

                      <div className="p-5">

                        <div className="flex flex-wrap items-start justify-between gap-3">

                          <div>
                            <h4 className="text-xl font-bold">
                              {vehicle.vehicle_name}
                            </h4>

                            <p className="mt-1 text-sm text-slate-500">
                              {vehicle.brand} {vehicle.model} · {vehicle.vehicle_year}
                            </p>
                          </div>

                          <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                            Active Vehicle
                          </span>

                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">

                          <div>
                            <p className="text-xs text-slate-400">
                              Plate Number
                            </p>

                            <p className="mt-1 text-sm font-semibold">
                              {vehicle.plate_number || 'Not provided'}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-400">
                              Vehicle ID
                            </p>

                            <p className="mt-1 text-sm font-semibold">
                              #{vehicle.vehicle_id}
                            </p>
                          </div>

                        </div>

                      </div>
                    </div>
                  ))}

                </div>

              )}

            </div>

            <div className="xl:col-span-2">

              <div className="mb-4">
                <h3 className="text-lg font-bold">
                  Maintenance Reminders
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Keep track of your next service.
                </p>
              </div>

              {dashboardLoading ? (
                <div className="rounded-2xl bg-white p-5 text-sm text-slate-500">
                  Loading reminders...
                </div>
              ) : reminders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
                  <div className="text-3xl">📅</div>

                  <p className="mt-3 font-bold">
                    No scheduled maintenance
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Your upcoming reminders will appear here.
                  </p>
                </div>
              ) : (

                <div className="space-y-4">

                  {reminders.map((reminder) => {
                    const days = Number(
                      reminder.days_until_next_maintenance
                    )

                    return (
                      <div
                        key={reminder.maintenance_id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                      >

                        <div className="flex items-center justify-between gap-2">

                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl">
                              🔧
                            </div>

                            <div>
                              <h4 className="font-bold">
                                {reminder.maintenance_type}
                              </h4>

                              <p className="text-xs text-slate-500">
                                {reminder.vehicle_name} · {reminder.brand} {reminder.model}
                              </p>
                            </div>
                          </div>

                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(reminder.maintenance_status)}`}>
                            {reminder.maintenance_status}
                          </span>

                        </div>

                        <div className="my-5 border-t border-slate-100" />

                        <p className="text-xs text-slate-400">
                          NEXT SCHEDULED MAINTENANCE
                        </p>

                        <p className="mt-2 text-xl font-extrabold text-slate-900">
                          {formatDate(reminder.next_maintenance_date)}
                        </p>

                        <p className="mt-2 text-xs text-slate-500">
                          {days < 0
                            ? `${Math.abs(days)} days overdue`
                            : days === 0
                              ? 'Scheduled for today'
                              : `${days} days remaining`}
                        </p>

                      </div>
                    )
                  })}

                </div>

              )}

                  <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">💡</span>
                      <div>
                        <p className="text-sm font-bold text-emerald-900">Car Care Reminder</p>
                        <p className="mt-1 text-xs leading-relaxed text-emerald-800">Follow your vehicle manufacturer's recommended service intervals.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>


              
              <section className="mt-8">

                <div className="mb-4">
                  <h3 className="text-lg font-bold">Recent Maintenance</h3>
                  <p className="mt-1 text-sm text-slate-500">A quick look at your maintenance history.</p>
                </div>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {dashboardLoading ? (
                    <p className="p-5 text-sm text-slate-500">
                      Loading maintenance history...
                    </p>
                  ) : recentMaintenance.length === 0 ? (
                    <div className="p-8 text-center">
                      <div className="text-3xl">🔧</div>
                      <p className="mt-3 font-bold">No maintenance records yet</p>
                      <p className="mt-1 text-sm text-slate-500"> Your completed maintenance activities will appear here.</p>
                    </div>
                  ) : (

                    recentMaintenance.map((record) => (
                      <div
                        key={record.maintenance_id}
                        className="flex flex-col gap-3 border-b border-slate-100 p-5 last:border-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">🔧</div>
                          <div>
                            <p className="font-bold">{record.maintenance_type}</p>
                            <p className="mt-1 text-xs text-slate-500">{record.vehicle_name} · {record.brand} {record.model}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 sm:gap-8">
                          <div>
                            <p className="text-xs text-slate-400">Last service</p>
                            <p className="mt-1 text-sm font-medium">{formatDate(record.maintenance_date)}</p>
                          </div>
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Recorded</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </>
          ) : activePage === 'My Garage' ?(
              <Garage />
          ) : activePage === 'Maintenance' ? (
              <Maintenance />
          ) : activePage === 'Car Care Guide' ? (
              <Guide />
          ) : (
            
            <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
              <div className="mx-auto max-w-lg text-center">
                <div className="text-5xl">🚗</div>
                <h2 className="mt-5 text-2xl font-bold">{activePage}</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">This section is part of Car Care Guide. We'll build its features in the next development steps.</p>
                <button
                  onClick={() => setActivePage('Dashboard')}
                  className="mt-6 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >Back to Dashboard</button>
              </div>
            </section>
          )}

          <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            Car Care Guide © 2026 · Take care of your ride.
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
