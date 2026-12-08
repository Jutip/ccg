
export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`/api/${endpoint}`, {
    ...options,

    credentials: 'include',

    headers: {
      ...(options.body ? {
        'Content-Type': 'application/json',
      } : {}),

      ...options.headers,
    },
  })

  let data

  try {
    data = await response.json()
  } catch {
    throw new Error(
      `Invalid server response. HTTP ${response.status}`
    )
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.error ||
      data.message ||
      `Request failed. HTTP ${response.status}`
    )
  }
return data
}
