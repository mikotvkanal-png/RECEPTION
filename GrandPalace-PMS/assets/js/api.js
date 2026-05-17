(function () {
  'use strict';
  const PMS = (window.PMS = window.PMS || {});

  PMS.useApi = location.protocol === 'http:' || location.protocol === 'https:';
  PMS.API_BASE = PMS.useApi ? '' : null;

  PMS.api = async function (path, options) {
    if (!PMS.useApi) throw new Error('API недоступен без сервера');
    const token = localStorage.getItem('pms_token');
    const headers = { 'Content-Type': 'application/json', ...(options && options.headers) };
    if (token) headers.Authorization = 'Bearer ' + token;

    const res = await fetch(PMS.API_BASE + '/api' + path, {
      ...options,
      headers,
    });

    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { error: text };
    }

    if (!res.ok) {
      const err = new Error((data && data.error) || 'Ошибка сервера ' + res.status);
      err.status = res.status;
      throw err;
    }
    return data;
  };

  PMS.apiGet = (path) => PMS.api(path);
  PMS.apiPut = (path, body) => PMS.api(path, { method: 'PUT', body: JSON.stringify(body) });
  PMS.apiPost = (path, body) => PMS.api(path, { method: 'POST', body: JSON.stringify(body) });

  PMS.loadStateFromApi = async function () {
    return PMS.apiGet('/state');
  };

  PMS.saveStateToApi = async function (state) {
    return PMS.apiPut('/state', state);
  };
})();
