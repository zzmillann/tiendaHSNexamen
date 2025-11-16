import { getTokens } from "./useTokens";
import useGlobalState from "../globalState/stateGlobal";

export async function secureFetch(url, options) {
  if (!options) {
    options = {};
  }

  const tokens = getTokens();
  const accessToken = tokens.accessToken;
  const refreshToken = tokens.refreshToken;

  if (!accessToken) {
    throw new Error("No hay accessToken. Debes iniciar sesión.");
  }

  if (!options.headers) {
    options.headers = {};
  }

  options.headers.Authorization = "Bearer " + accessToken;
  if (refreshToken) {
    options.headers["X-REFRESH-TOKEN"] = refreshToken;
  } else {
    options.headers["X-REFRESH-TOKEN"] = "";
  }

  let res = await fetch(url, options);

  if (res.status === 401) {
    console.log("Access token expirado o inválido, intentando refrescar...");
    
    if (!refreshToken) {
      console.error("No hay refreshToken disponible");
      throw new Error("refreshToken inválido. Debes iniciar sesión.");
    }

    try {
      const refreshRes = await fetch("http://localhost:3000/api/Cliente/refresh", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-REFRESH-TOKEN": refreshToken
        }
      });

      const json = await refreshRes.json();

      if (refreshRes.ok === false) {
        console.error("Error al refrescar token:", json.error);
        useGlobalState.getState().setAccessToken(null);
        useGlobalState.getState().setRefreshToken(null);
        throw new Error("refreshToken inválido. Debes iniciar sesión.");
      }

      const nuevoAccessToken = json.accessToken;
      useGlobalState.getState().setAccessToken(nuevoAccessToken);
      console.log("Token refrescado correctamente");

      options.headers.Authorization = "Bearer " + nuevoAccessToken;
      res = await fetch(url, options);
    } catch (error) {
      console.error("Error en el proceso de refresh:", error);
      useGlobalState.getState().setAccessToken(null);
      useGlobalState.getState().setRefreshToken(null);
      throw error;
    }
  }

  return res;
}
