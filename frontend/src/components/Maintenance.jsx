
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api.js'

function getLocalToday() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

function createEmptyForm(vehicleId = '') {
  return {
    vehicle_id: String(vehicleId),
    maintenance_type: '',
    maintenance_date: getLocalToday(),
    next_maintenance_date: '',
    notes: '',
  }
}

function formatDate(dateValue) {
  if (!dateValue) return 'Not scheduled'

  const date = new Date(`${dateValue}T00:00:00`)

  if (Number.isNaN(date.getTime())) return dateValue

  return date.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getStatusClasses(status) {
  const styles = {
    Upcoming: 'bg-[#EEF3F8] text-[#315A83]',
    Overdue: 'bg-red-50 text-red-700',
    'Due Today': 'bg-[#F5EFF2] text-[#75445F]',
    Unscheduled: 'bg-slate-100 text-slate-600',
  }

  return styles[status] ?? 'bg-slate-100 text-slate-600'
}

export default function Maintenance() {
  const [vehicles, setVehicles] = useState([])
  const [records, setRecords] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState(null)

  const [form, setForm] = useState(createEmptyForm())

  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      setLoading(true)
      setError('')

      try {
        const [vehicleResult, maintenanceResult] = await Promise.all([
          apiRequest('vehicles/read.php'),
          apiRequest('maintenance/read.php'),
        ])

        if (!cancelled) {
          setVehicles(vehicleResult.vehicles ?? [])

          setRecords(
            maintenanceResult.maintenance_records ?? []
          )
        }

      } catch (err) {
        if (!cancelled) {
          setError(err.message)
        }

      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      cancelled = true
    }

  }, [reload])

  function openAddForm() {
    const firstVehicleId = vehicles[0]?.vehicle_id ?? ''

    setEditingRecord(null)
    setForm(createEmptyForm(firstVehicleId))
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  function openEditForm(record) {
    setEditingRecord(record)

    setForm({
      vehicle_id: String(record.vehicle_id),
      maintenance_type: record.maintenance_type,
      maintenance_date: record.maintenance_date,
      next_maintenance_date: record.next_maintenance_date ?? '',
      notes: record.notes ?? '',
    })

    setError('')
    setNotice('')
    setFormOpen(true)
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function closeForm() {
    setFormOpen(false)
    setEditingRecord(null)
    setForm(createEmptyForm())
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setNotice('')

    try {
      const isEditing = Boolean(editingRecord)

      const payload = {
        maintenance_type: form.maintenance_type.trim(),
        maintenance_date: form.maintenance_date,
        next_maintenance_date:
          form.next_maintenance_date || null,
        notes: form.notes.trim() || null,
      }

      let endpoint
      let method

      if (isEditing) {
        endpoint = 'maintenance/update.php'
        method = 'PUT'

        payload.maintenance_id = editingRecord.maintenance_id

      } else {
        endpoint = 'maintenance/create.php'
        method = 'POST'

        payload.vehicle_id = Number(form.vehicle_id)
      }

      const result = await apiRequest(endpoint, {
        method,
        body: JSON.stringify(payload),
      })

      setNotice(
        result.message || 'Maintenance record saved successfully!'
      )

      closeForm()
      setReload((previous) => previous + 1)

    } catch (err) {
      setError(err.message)

    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(record) {
    const confirmed = window.confirm(
      `Delete the "${record.maintenance_type}" maintenance record?\n\n` +
      'This action cannot be undone.'
    )

    if (!confirmed) return

    setError('')
    setNotice('')

    try {
      const result = await apiRequest('maintenance/delete.php', {
        method: 'DELETE',
        body: JSON.stringify({
          maintenance_id: record.maintenance_id,
        }),
      })

      setNotice(
        result.message || 'Maintenance record deleted successfully!'
      )

      setReload((previous) => previous + 1)

    } catch (err) {
      setError(err.message)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#92516B] focus:ring-4 focus:ring-[#92516B]/10'

  return (
    <div>

      <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#92516B]">
            VEHICLE HEALTH
          </p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Maintenance Tracker
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Record services and stay ahead of your next maintenance schedule.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          disabled={vehicles.length === 0 || loading}
          className="w-fit rounded-xl bg-gradient-to-r from-[#744052] to-[#315A83] px-5 py-3 text-sm font-bold text-white transition hover:from-[#92516B] hover:to-[#315A83] disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Add Maintenance
        </button>
      </section>

      {notice && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-[#DCCAD5] bg-[#F5EFF2] p-4 text-sm text-[#75445F]"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {!loading && vehicles.length === 0 && (
        <div className="mb-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div className="text-4xl">🚗</div>
          <h3 className="mt-3 font-bold">
            You need a vehicle first
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            Add a vehicle to your garage before recording maintenance.
          </p>
        </div>
      )}

      {formOpen && (
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold">
                {editingRecord
                  ? 'Edit Maintenance'
                  : 'Add Maintenance Record'}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Enter your vehicle's maintenance information.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2"
          >

            <div className="sm:col-span-2">
              <label className="text-sm font-semibold text-slate-700">
                Select Vehicle
              </label>

              {editingRecord ? (

                <div className="mt-2 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
                  {editingRecord.vehicle_name} · {editingRecord.brand} {editingRecord.model}
                  <p className="mt-1 text-xs text-slate-400">
                    The vehicle cannot be changed when editing this record.
                  </p>
                </div>

              ) : (

                <select
                  name="vehicle_id"
                  required
                  value={form.vehicle_id}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="" disabled>
                    Choose a vehicle
                  </option>
                  {vehicles.map((vehicle) => (
                    <option
                      key={vehicle.vehicle_id}
                      value={vehicle.vehicle_id}
                    >
                      {vehicle.vehicle_name} — {vehicle.brand} {vehicle.model}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-semibold text-slate-700">
                Maintenance Type
              </label>
              <input
                type="text"
                name="maintenance_type"
                required
                minLength={1}
                maxLength={100}
                value={form.maintenance_type}
                onChange={handleChange}
                placeholder="e.g. Oil Change, Tire Rotation, Brake Inspection"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Maintenance Date
              </label>
              <input
                type="date"
                name="maintenance_date"
                required
                value={form.maintenance_date}
                onChange={handleChange}
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-400">
                When was the service performed?
              </p>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Next Maintenance Date
              </label>
              <input
                type="date"
                name="next_maintenance_date"
                min={form.maintenance_date}
                value={form.next_maintenance_date}
                onChange={handleChange}
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-400">
                Optional if not yet scheduled.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-semibold text-slate-700">
                Notes
              </label>
              <textarea
                name="notes"
                rows={4}
                maxLength={5000}
                value={form.notes}
                onChange={handleChange}
                placeholder="Add service details, parts replaced, or other notes..."
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={saving || vehicles.length === 0}
                className="rounded-xl bg-gradient-to-r from-[#744052] to-[#315A83] px-6 py-3 text-sm font-bold text-white transition hover:from-[#92516B] hover:to-[#315A83] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingRecord
                    ? 'Save Changes'
                    : 'Add Maintenance'}
              </button>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="font-bold">
            Maintenance History
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Your recorded vehicle services
          </p>
        </div>

        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
          {records.length} {records.length === 1 ? 'Record' : 'Records'}
        </span>
      </div>

      {loading ? (

        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          Loading maintenance records...
        </div>

      ) : records.length === 0 ? (

        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <div className="text-5xl">🔧</div>
          <h3 className="mt-4 text-lg font-bold">
            No maintenance records yet
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            Start recording your vehicle's services to keep track of its maintenance.
          </p>
          {vehicles.length > 0 && (
            <button
              type="button"
              onClick={openAddForm}
              className="mt-5 rounded-xl bg-gradient-to-r from-[#744052] to-[#315A83] px-5 py-3 text-sm font-bold text-white hover:from-[#92516B] hover:to-[#315A83]"
            >
              Record Your First Maintenance
            </button>
          )}
        </div>

      ) : (

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {records.map((record) => {

            const days = record.days_until_next_maintenance === null
              ? null
              : Number(record.days_until_next_maintenance)

            return (

              <article
                key={record.maintenance_id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF3F8] text-xl">
                      🔧
                    </div>
                    <div>
                      <h4 className="font-bold">
                        {record.maintenance_type}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500">
                        {record.vehicle_name} · {record.brand} {record.model}
                      </p>
                    </div>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(record.maintenance_status)}`}>
                    {record.maintenance_status}
                  </span>
                </div>

                <div className="my-5 grid grid-cols-2 gap-4 border-y border-slate-100 py-4">
                  <div>
                    <p className="text-xs text-slate-400">
                      Last Maintenance
                    </p>
                    <p className="mt-2 text-sm font-semibold">
                      {formatDate(record.maintenance_date)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Next Maintenance
                    </p>
                    <p className="mt-2 text-sm font-semibold">
                      {formatDate(record.next_maintenance_date)}
                    </p>
                  </div>
                </div>

                {days !== null && (
                  <p className="mb-4 text-xs text-slate-500">
                    {days < 0
                      ? `${Math.abs(days)} days overdue`
                      : days === 0
                        ? 'Scheduled for today'
                        : `${days} days remaining`}
                  </p>
                )}

                {record.notes && (
                  <div className="mb-5 rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-500">
                      NOTES
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                      {record.notes}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => openEditForm(record)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#92516B] hover:text-[#75445F]"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(record)}
                    className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
