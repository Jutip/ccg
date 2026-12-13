import { useState } from 'react'
import { apiRequest } from '../services/api.js'

export default function Auth({ onAuthenticated }) {
    const [mode, setMode] = useState('login')
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')
    const isRegistering = mode === 'register'

    async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setNotice('')
    setLoading(true)

    try {
        if (isRegistering) {

        if (password !== confirmPassword) {
            throw new Error('Passwords do not match.')
        }

        const result = await apiRequest('auth/register.php', {
            method: 'POST',
            body: JSON.stringify({
                full_name: fullName,
                email,
                password,
            }),
        })

        setMode('login')
        setPassword('')
        setConfirmPassword('')

        setNotice(
            result.message || 'Account created! Please sign in.'
        )

        } else {

        const result = await apiRequest('auth/login.php', {
            method: 'POST',
            body: JSON.stringify({
                email,
                password,
            }),
        })

        onAuthenticated(result.user)
        }

    } catch (err) {
        setError(err.message || 'Something went wrong.')

    } finally {
        setLoading(false)
    }
    }

    function changeMode(nextMode) {
        setMode(nextMode)
        setError('')
        setNotice('')
        setPassword('')
        setConfirmPassword('')
    }

    const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#92516B] focus:ring-4 focus:ring-[#92516B]/10'

    return (
    <div className="flex min-h-screen items-center justify-center bg-[#151A2D] p-5">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-[#151A2D] via-[#1B2035] to-[#315A83] p-10 text-white lg:flex">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/car-care-logo.png"
                alt="Car Care Guide logo"
                className="h-12 w-12 object-contain"
              />
              <div>
                <h2 className="font-extrabold tracking-wider text-[#F5F2F6]">CAR CARE</h2>
                <p className="text-xs tracking-widest text-[#B7C9E8]">GUIDE</p>
              </div>
            </div>

            <div className="mt-28">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D0A7BA]">YOUR JOURNEY STARTS HERE</p>
              <h1 className="mt-5 text-5xl font-extrabold leading-tight">Take care of
                <span className="block text-[#B7C9E8]">your ride.</span>
              </h1>
              <p className="mt-6 max-w-sm leading-relaxed text-slate-400">
                Learn the basics of vehicle maintenance,
                organize your personal garage, and keep
                track of your next service.
              </p>
            </div>
          </div>
          <div className="border-t border-slate-700 pt-5 text-xs text-slate-500">Car Care Guide © 2026</div>
        </div>

        <div className="flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <div className="flex items-center gap-3">
                <img
                  src="/car-care-logo.png"
                  alt="Car Care Guide logo"
                  className="h-11 w-11 object-contain"
                />
                <div>
                  <h2 className="font-extrabold text-slate-900">CAR CARE GUIDE</h2>
                  <p className="text-xs text-[#92516B]">Your vehicle companion</p>
                </div>
              </div>
            </div>

            <p className="text-sm font-semibold uppercase tracking-widest text-[#92516B]">{isRegistering ? 'GET STARTED' : 'WELCOME BACK'}</p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900"> {isRegistering ? 'Create your account' : 'Sign in to your garage'}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500"> {isRegistering ? 'Start organizing your vehicles and maintenance schedules.' : 'Your vehicles and maintenance records are waiting for you.'}</p>

            {error && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="mt-6 rounded-xl border border-[#DCCAD5] bg-[#F5EFF2] p-3 text-sm text-[#75445F]"
              >
                {notice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">

              {isRegistering && (
                <div>
                  <label className="text-sm font-semibold text-slate-700">Full Name</label>

                  <input
                    type="text"
                    name="full_name"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label className="text-sm font-semibold text-slate-700">Email Address</label>

                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  maxLength={150}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">Password</label>

                <input
                  type="password"
                  name="password"
                  autoComplete={
                    isRegistering ? 'new-password' : 'current-password'
                  }
                  required
                  minLength={8}
                  maxLength={72}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={inputClass}
                />
              </div>

              {isRegistering && (
                <div>
                  <label className="text-sm font-semibold text-slate-700">Confirm Password</label>

                  <input
                    type="password"
                    name="confirm_password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={72}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className={inputClass}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-[#744052] to-[#315A83] px-5 py-3.5 font-bold text-white shadow-sm transition hover:from-[#92516B] hover:to-[#315A83] disabled:cursor-not-allowed disabled:opacity-60"
              > {loading ? 'Please wait...' : isRegistering ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            <div className="mt-7 text-center text-sm text-slate-500">

              {isRegistering
                ? 'Already have an account? '
                : "Don't have an account? "}

              <button
                type="button"
                onClick={() =>
                  changeMode(isRegistering ? 'login' : 'register')
                }
                className="font-bold text-[#75445F] hover:text-[#92516B]"
              >
                {isRegistering ? 'Sign In' : 'Create Account'}
              </button>

            </div>

          </div>

        </div>

      </div>
    </div>
  )
}
