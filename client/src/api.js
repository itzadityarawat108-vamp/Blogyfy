async function request(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      };

  const response = await fetch(url, {
    credentials: "include",
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const message = data?.error || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  getMe: () => request("/api/auth/me"),
  signin: (payload) =>
    request("/api/auth/signin", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  signup: (payload) =>
    request("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () =>
    request("/api/auth/logout", {
      method: "POST",
    }),

  getBlogs: (params = {}) => {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.author) search.set("author", params.author);
    const qs = search.toString();
    return request(`/api/blogs${qs ? `?${qs}` : ""}`);
  },
  getBlog: (id) => request(`/api/blogs/${id}`),
  createBlog: (formData) =>
    request("/api/blogs", {
      method: "POST",
      body: formData,
    }),
  updateBlog: (id, formData) =>
    request(`/api/blogs/${id}`, {
      method: "PUT",
      body: formData,
    }),
  deleteBlog: (id) =>
    request(`/api/blogs/${id}`, {
      method: "DELETE",
    }),
};
