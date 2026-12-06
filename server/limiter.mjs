function currentDayKey(now = Date.now()) {
  // Use Asia/Shanghai calendar day so daily quotas reset overnight for China users.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(now);
}

export function createLimiter({
  maxRequestsPerMinute = 120,
  maxNewNamesPerIpPerDay = 5,
  maxDailySyntheses = 500,
  now = () => Date.now(),
} = {}) {
  let day = currentDayKey(now());
  let dailySyntheses = 0;
  const ipMinutes = new Map();
  const ipNamesToday = new Map();

  function rotateDayIfNeeded() {
    const today = currentDayKey(now());
    if (today !== day) {
      day = today;
      dailySyntheses = 0;
      ipNamesToday.clear();
    }
  }

  return {
    checkRequestRate(ip) {
      const ts = now();
      const windowStart = ts - 60_000;
      const list = (ipMinutes.get(ip) || []).filter((t) => t > windowStart);
      if (list.length >= maxRequestsPerMinute) {
        ipMinutes.set(ip, list);
        return false;
      }
      list.push(ts);
      ipMinutes.set(ip, list);
      if (ipMinutes.size > 5000) {
        for (const [k, v] of ipMinutes) {
          if (v.length === 0 || v[v.length - 1] <= windowStart) ipMinutes.delete(k);
        }
      }
      return true;
    },

    canCreateNewName(ip, cacheName) {
      rotateDayIfNeeded();
      const set = ipNamesToday.get(ip);
      if (!set) return true;
      if (set.has(cacheName)) return true;
      return set.size < maxNewNamesPerIpPerDay;
    },

    recordNewName(ip, cacheName) {
      rotateDayIfNeeded();
      let set = ipNamesToday.get(ip);
      if (!set) {
        set = new Set();
        ipNamesToday.set(ip, set);
      }
      set.add(cacheName);
    },

    tryConsumeDailyBudget() {
      rotateDayIfNeeded();
      if (dailySyntheses >= maxDailySyntheses) return false;
      dailySyntheses += 1;
      return true;
    },

    getStats() {
      rotateDayIfNeeded();
      return {
        day,
        dailySyntheses,
        maxDailySyntheses,
        activeIpsToday: ipNamesToday.size,
      };
    },
  };
}
