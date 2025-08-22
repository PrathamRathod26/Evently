export const fetchWithAuth = async (url, options = {}, retry = true) => {
  const token = localStorage.getItem("accessToken");

  const headers = {
    ...options.headers,
    authorization: `Bearer ${token}`,
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });

    if (response.status === 401 && retry) {
      const refreshResponse = await fetch(
        "http://localhost:5000/api/auth/refresh",
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!refreshResponse.ok) {
        throw new Error("Refresh token failed");
      }

      const { accessToken: newAccessToken } = await refreshResponse.json();
      localStorage.setItem("accessToken", newAccessToken);

      return fetchWithAuth(url, options, false);
    }

    return response;
  } catch (error) {
    console.error("Fetch with auth error:", error);
    throw error;
  }
};
