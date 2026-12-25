// Brauzer va server uchun umumiy konstantalar (bu faylda server kodi bo'lmasin)
export const ROLES = { ADMIN: 'ADMIN', EDITOR: 'EDITOR' };
export const MIN_PASSWORD = 8;
// Login: 3–32 belgi, lotin harflari, raqamlar, nuqta, _ va -
export const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;
export const USERNAME_HINT = "3–32 belgi: lotin harflari, raqamlar, nuqta, _ yoki -";
