(function () {
  'use strict';
  const PMS = (window.PMS = window.PMS || {});

  PMS.Auth = {
    getToken() {
      return localStorage.getItem('pms_token');
    },
    setToken(token) {
      if (token) localStorage.setItem('pms_token', token);
      else localStorage.removeItem('pms_token');
    },
    setUser(user) {
      if (user) localStorage.setItem('pms_user', JSON.stringify(user));
      else localStorage.removeItem('pms_user');
    },
    getUser() {
      try {
        return JSON.parse(localStorage.getItem('pms_user') || 'null');
      } catch {
        return null;
      }
    },
    isLoginPage() {
      return /login\.html$/i.test(location.pathname) || location.pathname.endsWith('/login');
    },
    async login(username, password) {
      const data = await PMS.apiPost('/auth/login', { username, password });
      PMS.Auth.setToken(data.token);
      PMS.Auth.setUser(data.user);
      PMS.currentUser = data.user;
      return data;
    },
    async logout() {
      try {
        if (PMS.useApi && PMS.Auth.getToken()) await PMS.apiPost('/auth/logout', {});
      } catch (_) {}
      PMS.Auth.setToken(null);
      PMS.Auth.setUser(null);
      PMS.currentUser = null;
      location.href = 'login.html';
    },
    redirectAfterLogin() {
      const params = new URLSearchParams(location.search);
      const next = params.get('next');
      location.href = next && !next.includes('login') ? next : 'index.html';
    },
    async requireAuth() {
      if (PMS.Auth.isLoginPage()) return;
      if (!PMS.useApi) return;

      const token = PMS.Auth.getToken();
      if (!token) {
        const next = encodeURIComponent(location.pathname.split('/').pop() || 'index.html');
        location.href = 'login.html?next=' + next;
        return;
      }

      try {
        const me = await PMS.apiGet('/auth/me');
        PMS.currentUser = {
          id: me.id,
          username: me.username,
          fullName: me.fullName,
          role: me.role,
        };
        PMS.Auth.setUser(PMS.currentUser);
      } catch (e) {
        PMS.Auth.setToken(null);
        location.href = 'login.html';
      }
    },
  };

  PMS.requireAuth = PMS.Auth.requireAuth;
})();
