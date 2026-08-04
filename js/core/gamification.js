/* ============================================================
   FORJA · gamification.js
   El motor del juego: XP, puntos de liga, rachas, récords,
   estadísticas, logros y clasificación.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, Ex = App.Ex, R = App.Ranks;

  var LVL_F = { 1: 1, 2: 1.25, 3: 1.5 };

  /* ---------- XP y calorías ---------- */
  function setXp(ex, set, bodyWeight) {
    if (!ex || !set) return 0;
    var lvlF = LVL_F[ex.lvl] || 1;
    var base = ex.type === 'time' ? (set.sec || 0) / 6 * 1.1 : (set.reps || 0) * 1.1;
    var loadF = 1;
    if (set.weight > 0 && bodyWeight > 0) loadF = 1 + U.clamp(set.weight / bodyWeight, 0, 2) * 0.45;
    var metF = 0.85 + (ex.met || 4) / 20;
    var xp = base * lvlF * loadF * metF;
    if (ex.unil) xp *= 1.15;                       // unilateral: cuenta por lado
    return Math.max(1, Math.round(xp));
  }

  function kcal(met, sec, kg) {
    if (!sec || !kg) return 0;
    return (met || 3) * 3.5 * kg / 200 * (sec / 60);
  }

  /* Volumen levantado en kg (peso corporal estimado incluido en calisténicos) */
  function setVolume(ex, set, bodyWeight) {
    var reps = ex.type === 'time' ? Math.round((set.sec || 0) / 3) : (set.reps || 0);
    var load = set.weight > 0 ? set.weight : bodyWeight * bodyRatio(ex);
    return Math.round(reps * load);
  }
  function bodyRatio(ex) {
    // Fracción aproximada del peso corporal que mueve cada patrón
    var g = ex.group;
    if (['pecho', 'triceps'].indexOf(g) >= 0) return 0.62;
    if (['espalda', 'biceps'].indexOf(g) >= 0) return 0.7;
    if (['cuadriceps', 'gluteos', 'isquiotibiales'].indexOf(g) >= 0) return 0.72;
    if (['abdomen', 'oblicuos', 'lumbar'].indexOf(g) >= 0) return 0.4;
    if (['pantorrillas'].indexOf(g) >= 0) return 0.85;
    if (['cardio'].indexOf(g) >= 0) return 0.3;
    return 0.35;
  }

  /* ---------- Guardar sesión ---------- */
  /**
   * finishSession(profile, draft)
   * draft = { startedAt, durationSec, routineId, routineName, entries:[{exId, sets:[{reps,sec,weight}]}] }
   */
  function finishSession(profile, draft) {
    var bw = (profile.bio && profile.bio.weightKg) || 70;
    var day = U.today();
    var xpTotal = 0, volume = 0, reps = 0, setsDone = 0, calories = 0, isoSec = 0, workSec = 0;
    var groups = {};
    var newPrs = [];
    var entries = [];

    (draft.entries || []).forEach(function (en) {
      var ex = Ex.byId(en.exId);
      if (!ex) return;
      var sets = (en.sets || []).filter(function (s) { return (s.reps > 0 || s.sec > 0); });
      if (!sets.length) return;
      var exXp = 0, exVol = 0;
      sets.forEach(function (s) {
        var x = setXp(ex, s, bw);
        exXp += x;
        exVol += setVolume(ex, s, bw);
        reps += ex.type === 'time' ? 0 : (s.reps || 0);
        setsDone++;
        var sec = ex.type === 'time' ? (s.sec || 0) : (s.reps || 0) * 3.2;
        workSec += sec;
        calories += kcal(ex.met, sec, bw);
        if (ex.type === 'time') isoSec += (s.sec || 0);
      });
      xpTotal += exXp; volume += exVol;
      groups[ex.group] = (groups[ex.group] || 0) + 1;
      (ex.sec || []).forEach(function (g) { groups[g] = (groups[g] || 0) + 0.5; });

      // Récords personales
      var pr = profile.prs[ex.id] || { reps: 0, weight: 0, sec: 0, volume: 0, date: null };
      var best = { reps: pr.reps, weight: pr.weight, sec: pr.sec, volume: pr.volume || 0 };
      var improved = false;
      sets.forEach(function (s) {
        if (ex.type === 'time') { if ((s.sec || 0) > best.sec) { best.sec = s.sec; improved = true; } }
        else {
          if ((s.weight || 0) > best.weight) { best.weight = s.weight || 0; best.reps = s.reps || 0; improved = true; }
          else if ((s.weight || 0) === best.weight && (s.reps || 0) > best.reps) { best.reps = s.reps || 0; improved = true; }
        }
      });
      if (exVol > best.volume) { best.volume = exVol; improved = improved || pr.date !== null; }
      if (improved) {
        best.date = day;
        profile.prs[ex.id] = best;
        newPrs.push({ ex: ex, pr: best });
      } else if (!pr.date) {
        best.date = day; profile.prs[ex.id] = best;
      }

      entries.push({ exId: ex.id, group: ex.group, sets: sets, xp: exXp, volume: exVol });
    });

    if (!entries.length) return null;

    calories += kcal(2, Math.max(0, (draft.durationSec || 0) - workSec), bw); // descansos
    var groupList = Object.keys(groups).sort(function (a, b) { return groups[b] - groups[a]; });

    var streakBefore = profile.streak.current;
    var streakInfo = updateStreak(profile, day);
    var streakBonus = Math.min(25, streakInfo.current * 2);
    var lpGain = Math.round(xpTotal * 0.3) + streakBonus + newPrs.length * 5;

    var session = {
      id: U.uid('s'),
      date: day,
      time: U.nowTime(),
      startedAt: draft.startedAt || Date.now(),
      durationSec: Math.max(30, Math.round(draft.durationSec || workSec)),
      routineId: draft.routineId || null,
      routineName: draft.routineName || 'Entreno libre',
      entries: entries,
      groups: groupList,
      xp: xpTotal, lp: lpGain, volume: volume, reps: reps, sets: setsDone,
      calories: Math.round(calories),
      prs: newPrs.length
    };

    var lvlBefore = R.levelFromXp(profile.xp).level;
    var rankBefore = R.rankFromLp(profile.lp);

    profile.sessions.push(session);
    profile.xp += xpTotal;
    profile.lp += lpGain;
    App.Store.save(true);

    var missions = App.Missions.claimReady(profile);
    var achievements = checkAchievements(profile);

    var lvlAfter = R.levelFromXp(profile.xp);
    var rankAfter = R.rankFromLp(profile.lp);
    App.Store.save(true);

    return {
      session: session,
      xp: xpTotal, lp: lpGain, streakBonus: streakBonus,
      calories: session.calories, volume: volume, reps: reps,
      prs: newPrs, groups: groupList,
      streak: streakInfo, streakUp: streakInfo.current > streakBefore,
      levelUp: lvlAfter.level > lvlBefore ? lvlAfter.level : 0,
      levelsGained: Math.max(0, lvlAfter.level - lvlBefore),
      rankUp: rankAfter.label !== rankBefore.label ? rankAfter : null,
      tierUp: rankAfter.tierIndex > rankBefore.tierIndex,
      missions: missions,
      achievements: achievements
    };
  }

  /* ---------- Racha ---------- */
  function updateStreak(profile, day) {
    var st = profile.streak;
    if (st.lastDay === day) return st;
    if (!st.lastDay) { st.current = 1; }
    else {
      var gap = U.daysBetween(st.lastDay, day);
      if (gap === 1) st.current += 1;
      else if (gap === 2 && (st.freezes || 0) > 0) { st.freezes -= 1; st.current += 1; st.usedFreeze = day; }
      else if (gap <= 0) { /* fecha rara: no tocar */ }
      else st.current = 1;
    }
    st.lastDay = day;
    st.best = Math.max(st.best || 0, st.current);
    // Se recupera un "salvavidas" cada 10 días de racha
    if (st.current > 0 && st.current % 10 === 0) st.freezes = Math.min(3, (st.freezes || 0) + 1);
    return st;
  }

  /** La racha se rompe si han pasado más de 1 día sin entrenar (se calcula al abrir) */
  function refreshStreak(profile) {
    var st = profile.streak;
    if (!st.lastDay) return st;
    var gap = U.daysBetween(st.lastDay, U.today());
    if (gap > 2 || (gap === 2 && (st.freezes || 0) <= 0)) {
      if (st.current !== 0) { st.current = 0; App.Store.save(); }
    }
    return st;
  }

  /* ---------- Estadísticas ---------- */
  function stats(profile) {
    var s = {
      sessions: 0, xp: profile.xp || 0, lp: profile.lp || 0, minutes: 0, volume: 0, calories: 0,
      reps: 0, sets: 0, distinctEx: 0, groupsCount: 0, prs: 0,
      streak: profile.streak.current || 0, bestStreak: profile.streak.best || 0,
      byGroup: {}, byDay: {}, byWeek: {}, byMonth: {}, exReps: {}, exBest: {},
      legSessions: 0, coreSessions: 0, cardioSessions: 0, mobilitySessions: 0,
      earlyCount: 0, nightCount: 0, weekendCount: 0, mondayCount: 0, doubleDays: 0,
      longestSession: 0, bestSessionXp: 0, bestPlank: 0, bestPushupSet: 0, bestPullupSet: 0,
      squatsInSession: 0, burpeesTotal: 0, isoSeconds: 0,
      bestWeekSessions: 0, bestMonthSessions: 0, perfectWeeks: 0,
      weightLogs: (profile.weightLog || []).length,
      missionsDone: (profile.missions && profile.missions.doneCount) || 0,
      rivals: App.Store.rivals().length,
      onboarded: !!profile.onboarded,
      customized: profile.name !== 'Atleta' && !!profile.avatar,
      firstDay: null, lastDay: profile.streak.lastDay
    };
    var exSeen = {}, dayCount = {};

    (profile.sessions || []).forEach(function (ss) {
      s.sessions++;
      s.minutes += (ss.durationSec || 0) / 60;
      s.volume += ss.volume || 0;
      s.calories += ss.calories || 0;
      s.reps += ss.reps || 0;
      s.sets += ss.sets || 0;
      s.longestSession = Math.max(s.longestSession, Math.round((ss.durationSec || 0) / 60));
      s.bestSessionXp = Math.max(s.bestSessionXp, ss.xp || 0);
      if (!s.firstDay || ss.date < s.firstDay) s.firstDay = ss.date;

      dayCount[ss.date] = (dayCount[ss.date] || 0) + 1;
      s.byDay[ss.date] = (s.byDay[ss.date] || 0) + (ss.xp || 0);
      var wk = U.weekKey(ss.date), mk = U.monthKey(ss.date);
      s.byWeek[wk] = s.byWeek[wk] || { xp: 0, days: {}, sessions: 0, minutes: 0 };
      s.byWeek[wk].xp += ss.xp || 0; s.byWeek[wk].days[ss.date] = 1; s.byWeek[wk].sessions++;
      s.byWeek[wk].minutes += (ss.durationSec || 0) / 60;
      s.byMonth[mk] = (s.byMonth[mk] || 0) + 1;

      var hour = ss.time ? parseInt(ss.time.split(':')[0], 10) : 12;
      if (hour < 8) s.earlyCount++;
      if (hour >= 22) s.nightCount++;
      var dow = U.dowIndex(ss.date);
      if (dow >= 5) s.weekendCount++;
      if (dow === 0) s.mondayCount++;

      var gl = ss.groups || [];
      if (gl.some(function (g) { return ['cuadriceps', 'gluteos', 'isquiotibiales'].indexOf(g) >= 0; })) s.legSessions++;
      if (gl.some(function (g) { return ['abdomen', 'oblicuos', 'lumbar'].indexOf(g) >= 0; })) s.coreSessions++;
      if (gl.indexOf('cardio') >= 0) s.cardioSessions++;
      if (gl.indexOf('movilidad') >= 0) s.mobilitySessions++;

      var squatsHere = 0;
      (ss.entries || []).forEach(function (en) {
        exSeen[en.exId] = true;
        s.byGroup[en.group] = (s.byGroup[en.group] || 0) + (en.volume || 0);
        var ex = Ex.byId(en.exId);
        (en.sets || []).forEach(function (st) {
          s.exReps[en.exId] = (s.exReps[en.exId] || 0) + (st.reps || 0);
          if (st.sec) s.isoSeconds += st.sec;
          if (en.exId === 'plancha' || en.exId === 'plancha-lateral') s.bestPlank = Math.max(s.bestPlank, st.sec || 0);
          if (/^flex-/.test(en.exId)) s.bestPushupSet = Math.max(s.bestPushupSet, st.reps || 0);
          if (/^dominadas/.test(en.exId)) s.bestPullupSet = Math.max(s.bestPullupSet, st.reps || 0);
          if (/^sentadilla/.test(en.exId)) squatsHere += st.reps || 0;
          if (en.exId === 'burpees') s.burpeesTotal += st.reps || 0;
          if (ex) {
            var b = s.exBest[en.exId] || { reps: 0, weight: 0, sec: 0 };
            b.reps = Math.max(b.reps, st.reps || 0);
            b.weight = Math.max(b.weight, st.weight || 0);
            b.sec = Math.max(b.sec, st.sec || 0);
            s.exBest[en.exId] = b;
          }
        });
      });
      s.squatsInSession = Math.max(s.squatsInSession, squatsHere);
    });

    s.minutes = Math.round(s.minutes);
    s.calories = Math.round(s.calories);
    s.distinctEx = Object.keys(exSeen).length;
    s.groupsCount = Object.keys(s.byGroup).length;
    s.prs = Object.keys(profile.prs || {}).filter(function (k) { return !!(profile.prs[k] || {}).date; }).length;
    s.doubleDays = Object.keys(dayCount).filter(function (d) { return dayCount[d] >= 2; }).length;
    s.daysActive = Object.keys(dayCount).length;

    var planDays = (profile.bio && profile.bio.daysPerWeek) || 3;
    Object.keys(s.byWeek).forEach(function (w) {
      var d = Object.keys(s.byWeek[w].days).length;
      s.bestWeekSessions = Math.max(s.bestWeekSessions, d);
      if (d >= planDays) s.perfectWeeks++;
    });
    Object.keys(s.byMonth).forEach(function (mk) {
      s.bestMonthSessions = Math.max(s.bestMonthSessions, s.byMonth[mk]);
    });

    var lvl = R.levelFromXp(s.xp);
    s.level = lvl.level;
    var rk = R.rankFromLp(s.lp);
    s.tierIndex = rk.tierIndex;
    s.crowns = rk.crownsFromRank + (profile.crowns || 0);

    var wp = App.Profile.weightProgress(profile);
    s.reachedTargetWeight = wp ? wp.reached : false;

    var lb = leaderboard();
    s.isLeader = lb.length > 0 && lb[0].id === profile.id && lb.length > 1;

    return s;
  }

  /* ---------- Contextos para misiones ---------- */
  function ctxFrom(profile, sessions) {
    var c = {
      sessions: sessions.length, xp: 0, minutes: 0, calories: 0, reps: 0, setsDone: 0,
      groups: {}, groupsCount: 0, isoSeconds: 0, newExercises: 0, prs: 0, days: 0,
      cardioSessions: 0, legSessions: 0, coreSessions: 0, mobilitySessions: 0
    };
    var days = {}, exHere = {};
    var firstSeen = {};
    (profile.sessions || []).forEach(function (ss) {
      (ss.entries || []).forEach(function (en) {
        if (!firstSeen[en.exId]) firstSeen[en.exId] = ss.date;
      });
    });
    sessions.forEach(function (ss) {
      c.xp += ss.xp || 0;
      c.minutes += (ss.durationSec || 0) / 60;
      c.calories += ss.calories || 0;
      c.reps += ss.reps || 0;
      c.setsDone += ss.sets || 0;
      c.prs += ss.prs || 0;
      days[ss.date] = 1;
      (ss.groups || []).forEach(function (g) { c.groups[g] = (c.groups[g] || 0) + 1; });
      var gl = ss.groups || [];
      if (gl.indexOf('cardio') >= 0) c.cardioSessions++;
      if (gl.some(function (g) { return ['cuadriceps', 'gluteos', 'isquiotibiales'].indexOf(g) >= 0; })) c.legSessions++;
      if (gl.some(function (g) { return ['abdomen', 'oblicuos', 'lumbar'].indexOf(g) >= 0; })) c.coreSessions++;
      if (gl.indexOf('movilidad') >= 0) c.mobilitySessions++;
      (ss.entries || []).forEach(function (en) {
        exHere[en.exId] = 1;
        if (firstSeen[en.exId] === ss.date) c.newExercises++;
        (en.sets || []).forEach(function (st) { if (st.sec) c.isoSeconds += st.sec; });
      });
    });
    c.minutes = Math.round(c.minutes);
    c.calories = Math.round(c.calories);
    c.groupsCount = Object.keys(c.groups).length;
    c.days = Object.keys(days).length;
    return c;
  }
  function dayCtx(profile) {
    var day = U.today();
    return ctxFrom(profile, (profile.sessions || []).filter(function (s) { return s.date === day; }));
  }
  function weekCtx(profile) {
    var wk = U.weekKey();
    return ctxFrom(profile, (profile.sessions || []).filter(function (s) { return U.weekKey(s.date) === wk; }));
  }

  /* ---------- Logros ---------- */
  function checkAchievements(profile) {
    var unlocked = [];
    for (var pass = 0; pass < 3; pass++) {
      var s = stats(profile);
      var found = 0;
      App.Achievements.LIST.forEach(function (ac) {
        if (profile.achievements[ac.id]) return;
        var v = 0;
        try { v = ac.m(s) || 0; } catch (e) { v = 0; }
        if (v >= ac.target) {
          profile.achievements[ac.id] = U.today();
          profile.xp += ac.xp || 0;
          profile.lp += ac.lp || 0;
          unlocked.push(ac);
          found++;
        }
      });
      if (!found) break;
    }
    if (unlocked.length) App.Store.save(true);
    return unlocked;
  }

  function achievementProgress(profile) {
    var s = stats(profile);
    return App.Achievements.LIST.map(function (ac) {
      var v = 0;
      try { v = ac.m(s) || 0; } catch (e) { v = 0; }
      return {
        ac: ac, value: v, target: ac.target,
        done: !!profile.achievements[ac.id],
        date: profile.achievements[ac.id] || null,
        progress: U.clamp(v / ac.target, 0, 1)
      };
    });
  }

  /* ---------- LP en un rango de fechas (para rankings semanales) ---------- */
  function lpInRange(profile, from, to) {
    return U.sum((profile.sessions || []).filter(function (s) {
      return s.date >= from && s.date <= to;
    }), function (s) { return s.lp || 0; });
  }
  function xpInRange(profile, from, to) {
    return U.sum((profile.sessions || []).filter(function (s) {
      return s.date >= from && s.date <= to;
    }), function (s) { return s.xp || 0; });
  }

  /* ---------- Clasificación ---------- */
  /**
   * leaderboard(metric) -> lista ordenada mezclando perfiles locales y rivales importados
   * metric: 'lp' | 'week' | 'streak' | 'xp' | 'volume' | 'sessions'
   */
  function leaderboard(metric) {
    metric = metric || 'lp';
    var wkStart = U.weekKey(), today = U.today();
    var rows = App.Store.profiles().map(function (p) {
      var lvl = R.levelFromXp(p.xp), rk = R.rankFromLp(p.lp);
      return {
        id: p.id, name: p.name, avatar: p.avatar, local: true,
        lp: p.lp || 0, xp: p.xp || 0, level: lvl.level, rank: rk.label, rankObj: rk,
        crowns: rk.crownsFromRank + (p.crowns || 0),
        streak: p.streak.current || 0, bestStreak: p.streak.best || 0,
        sessions: (p.sessions || []).length,
        volume: U.sum(p.sessions || [], function (s) { return s.volume || 0; }),
        minutes: Math.round(U.sum(p.sessions || [], function (s) { return s.durationSec || 0; }) / 60),
        week: lpInRange(p, wkStart, today),
        achievements: Object.keys(p.achievements || {}).length,
        updatedAt: Date.now()
      };
    });
    App.Store.rivals().forEach(function (c) {
      var rk = R.rankFromLp(c.lp || 0);
      rows.push({
        id: c.id, name: c.name, avatar: c.avatar || '🙂', local: false,
        lp: c.lp || 0, xp: c.xp || 0, level: c.level || R.levelFromXp(c.xp || 0).level,
        rank: c.rank || rk.label, rankObj: rk,
        crowns: c.crowns !== undefined ? (rk.crownsFromRank + c.crowns) : rk.crownsFromRank,
        streak: c.streak || 0, bestStreak: c.bestStreak || 0,
        sessions: c.sessions || 0, volume: c.volume || 0, minutes: c.minutes || 0,
        week: c.weekLp || 0, achievements: c.achievements || 0,
        updatedAt: c.updatedAt || 0
      });
    });
    var key = { lp: 'lp', week: 'week', streak: 'streak', xp: 'xp', volume: 'volume', sessions: 'sessions' }[metric] || 'lp';
    rows.sort(function (a, b) { return (b[key] || 0) - (a[key] || 0) || (b.lp - a.lp); });
    rows.forEach(function (r, i) { r.pos = i + 1; });
    return rows;
  }

  /* ---------- Utilidades varias ---------- */
  function levelFromXp(xp) { return R.levelFromXp(xp); }
  function rankFromLp(lp) { return R.rankFromLp(lp); }

  /** Serie diaria de una métrica para gráficos (últimos n días) */
  function series(profile, days, metric) {
    var out = [];
    var start = U.addDays(U.today(), -(days - 1));
    var byDay = {};
    (profile.sessions || []).forEach(function (s) {
      if (s.date < start) return;
      byDay[s.date] = (byDay[s.date] || 0) + (
        metric === 'xp' ? (s.xp || 0) :
          metric === 'volume' ? (s.volume || 0) :
            metric === 'minutes' ? Math.round((s.durationSec || 0) / 60) :
              metric === 'calories' ? (s.calories || 0) :
                metric === 'reps' ? (s.reps || 0) : 1
      );
    });
    for (var i = 0; i < days; i++) {
      var d = U.addDays(start, i);
      out.push({ label: U.fromKey(d).getDate() + (i === 0 || U.fromKey(d).getDate() === 1 ? '/' + (U.fromKey(d).getMonth() + 1) : ''), value: byDay[d] || 0, day: d });
    }
    return out;
  }

  App.Game = {
    setXp: setXp, kcal: kcal, setVolume: setVolume, bodyRatio: bodyRatio,
    finishSession: finishSession, updateStreak: updateStreak, refreshStreak: refreshStreak,
    stats: stats, dayCtx: dayCtx, weekCtx: weekCtx,
    checkAchievements: checkAchievements, achievementProgress: achievementProgress,
    lpInRange: lpInRange, xpInRange: xpInRange, leaderboard: leaderboard,
    levelFromXp: levelFromXp, rankFromLp: rankFromLp, series: series
  };
})(window.App);
