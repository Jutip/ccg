
import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api.js'

const emptyForm = {
  vehicle_name: '',
  brand: '',
  model: '',
  vehicle_year: String(new Date().getFullYear()),
  plate_number: '',
}

export default function Garage() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState(null)

  const [form, setForm] = useState(emptyForm)

  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadVehicles() {
      setLoading(true)
      setError('')

      try {
        const result = await apiRequest('vehicles/read.php')

        if (!cancelled) {
          setVehicles(result.vehicles ?? [])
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

    loadVehicles()

    return () => {
      cancelled = true
    }
  }, [reload])

  function openAddForm() {
    setEditingVehicle(null)
    setForm(emptyForm)
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  function openEditForm(vehicle) {
    setEditingVehicle(vehicle)

    setForm({
      vehicle_name: vehicle.vehicle_name,
      brand: vehicle.brand,
      model: vehicle.model,
      vehicle_year: String(vehicle.vehicle_year),
      plate_number: vehicle.plate_number ?? '',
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

  async function handleSubmit(event) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setNotice('')

    try {
      const isEditing = Boolean(editingVehicle)

      const payload = {
        ...form,
        vehicle_year: Number(form.vehicle_year),
      }

      if (isEditing) {
        payload.vehicle_id = editingVehicle.vehicle_id
      }

      const result = await apiRequest(
        isEditing ? 'vehicles/update.php' : 'vehicles/create.php',
        {
          method: isEditing ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        }
      )

      setNotice(result.message || 'Vehicle saved successfully!')
      setFormOpen(false)
      setEditingVehicle(null)
      setForm(emptyForm)

      setReload((previous) => previous + 1)

    } catch (err) {
      setError(err.message)

    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(vehicle) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${vehicle.vehicle_name}?\n\n` +
      'Its associated maintenance records will also be deleted.'
    )

    if (!confirmed) return

    setError('')
    setNotice('')

    try {
      const result = await apiRequest('vehicles/delete.php', {
        method: 'DELETE',
        body: JSON.stringify({
          vehicle_id: vehicle.vehicle_id,
        }),
      })

      setNotice(result.message || 'Vehicle deleted successfully!')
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
            PERSONAL GARAGE
          </p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            My Vehicles
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Manage your vehicles and keep their information organized.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="w-fit rounded-xl bg-gradient-to-r from-[#744052] to-[#315A83] px-5 py-3 text-sm font-bold text-white transition hover:from-[#92516B] hover:to-[#315A83]"
        >
          + Add Vehicle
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

      {formOpen && (
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold">
                {editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Enter your vehicle information below.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFormOpen(false)
                setEditingVehicle(null)
                setForm(emptyForm)
                setError('')
              }}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-sm font-semibold text-slate-700">
                Vehicle Nickname
              </label>
              <input
                type="text"
                name="vehicle_name"
                required
                maxLength={100}
                value={form.vehicle_name}
                onChange={handleChange}
                placeholder="e.g. My Daily Car"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Brand
              </label>
              <input
                type="text"
                name="brand"
                required
                maxLength={100}
                value={form.brand}
                onChange={handleChange}
                placeholder="e.g. Toyota"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Model
              </label>
              <input
                type="text"
                name="model"
                required
                maxLength={100}
                value={form.model}
                onChange={handleChange}
                placeholder="e.g. Vios"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Manufacturing Year
              </label>
              <input
                type="number"
                name="vehicle_year"
                required
                min="1901"
                max={new Date().getFullYear() + 1}
                value={form.vehicle_year}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Plate Number
              </label>
              <input
                type="text"
                name="plate_number"
                maxLength={20}
                value={form.plate_number}
                onChange={handleChange}
                placeholder="e.g. ABC1234"
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-400">
                Optional
              </p>
            </div>

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-[#744052] to-[#315A83] px-6 py-3 text-sm font-bold text-white transition hover:from-[#92516B] hover:to-[#315A83] disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingVehicle
                    ? 'Save Changes'
                    : 'Add Vehicle'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setFormOpen(false)
                  setEditingVehicle(null)
                  setForm(emptyForm)
                }}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-bold">
          Your Garage
        </h3>
        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
          {vehicles.length} {vehicles.length === 1 ? 'Vehicle' : 'Vehicles'}
        </span>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          Loading your vehicles...
        </div>

      ) : vehicles.length === 0 ? (

        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <div className="text-5xl">🚗</div>
          <h3 className="mt-4 text-lg font-bold">
            Your garage is empty
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            Add your first vehicle to start tracking its maintenance.
          </p>
          <button
            type="button"
            onClick={openAddForm}
            className="mt-5 rounded-xl bg-gradient-to-r from-[#744052] to-[#315A83] px-5 py-3 text-sm font-bold text-white hover:from-[#92516B] hover:to-[#315A83]"
          >
            Add Your First Vehicle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((vehicle) => (
            <article
              key={vehicle.vehicle_id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >

              <div className="flex min-h-36 items-center justify-center bg-gradient-to-br from-[#744052] to-[#315A83]">
                <div className="text-center">
                  <div className="text-7xl">🚘</div>
                  <p className="mt-3 text-xs font-bold tracking-widest text-[#E8DDE6]">
                    PERSONAL GARAGE
                  </p>
                </div>
              </div>

              <div className="p-5">
                <h4 className="text-xl font-extrabold">
                  {vehicle.vehicle_name}
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  {vehicle.brand} {vehicle.model}
                </p>
                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      Manufacturing Year
                    </span>
                    <span className="text-sm font-semibold">
                      {vehicle.vehicle_year}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      Plate Number
                    </span>
                    <span className="text-sm font-semibold">
                      {vehicle.plate_number || 'Not provided'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => openEditForm(vehicle)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#92516B] hover:text-[#75445F]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(vehicle)}
                    className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
