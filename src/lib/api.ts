// Try to require axios at runtime; fall back to a small fetch-based client if axios isn't available
declare const require: any;
let axios: any = null;
try {
  axios = require("axios");
} catch (e) {
  axios = null;
}

type ClientConfig = { baseURL?: string; headers?: Record<string, string> };

function createFetchClient(config: ClientConfig) {
  const reqInterceptors: Array<(c: any) => any> = [];

  const instance: any = {
    defaults: { headers: config.headers || {} },
    interceptors: {
      request: {
        use(fn: (c: any) => any) {
          reqInterceptors.push(fn);
        },
      },
    },
  };

  async function request(method: string, url: string, data?: any, options: any = {}) {
    let cfg: any = {
      method,
      url: (config.baseURL || "") + url,
      headers: { ...(config.headers || {}), ...(options.headers || {}) },
      data,
    };

    for (const fn of reqInterceptors) {
      // allow interceptor to modify config
      // if it returns a value, use it
      const res = fn(cfg) || cfg;
      cfg = res;
    }

    const fetchOptions: any = { method: cfg.method, headers: cfg.headers };
    if (cfg.data !== undefined) fetchOptions.body = JSON.stringify(cfg.data);

    const res = await fetch(cfg.url, fetchOptions);
    const contentType = res.headers.get("content-type") || "";
    const body = contentType.includes("application/json") ? await res.json() : await res.text();
    return { data: body, status: res.status, headers: res.headers };
  }

  instance.get = (url: string, options?: any) => request("GET", url, undefined, options);
  instance.post = (url: string, data?: any, options?: any) => request("POST", url, data, options);
  instance.put = (url: string, data?: any, options?: any) => request("PUT", url, data, options);
  instance.delete = (url: string, options?: any) => request("DELETE", url, undefined, options);
  instance.request = (cfg: any) => request(cfg.method || "GET", cfg.url, cfg.data, { headers: cfg.headers });

  return instance;
}

const api = axios
  ? axios.create({
      baseURL: "http://localhost:9090",
      headers: { "Content-Type": "application/json" },
    })
  : createFetchClient({ baseURL: "http://localhost:9090", headers: { "Content-Type": "application/json" } });

api.interceptors.request.use((config: any) => {
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;