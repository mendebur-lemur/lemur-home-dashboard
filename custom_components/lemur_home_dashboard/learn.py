"""Enerji → Öğren: learning a device's real power with a plug that measures, moved from device to device.

LightLearn  runs inside Home Assistant (the tablet may be closed): standby, a short probe (white, red, green, blue
            at 100%) that sets the plan, then every white tone and color at every brightness step, then each of the
            light's own effects (averaged over a while, they keep changing) and a brightness curve for effects from three
            of them. Each step waits until the plug's reading settles. The light goes back to how it was at the end,
            on pause and on cancel. The effect part can be skipped; what was measured is kept.
StateLearn  listens: the plug's watts and the device's state together, a time-weighted average per state.
AvgLearn    an always-on device (fridge, router): only the start is kept (across restarts); the average comes from
            Home Assistant's own records of the plug.
A light run is saved after every step (the plan, what was measured, the next step) and goes on after a restart
from where it was: standby and the probe are not repeated.
None writes the device record: the admin page saves the result. A plug serves one run at a time. Lights on the
same bridge or MQTT can learn at once: a step sends a command every few seconds, and each light has its own plug.
"""
from __future__ import annotations

import asyncio
import logging
import time
from typing import Any

from homeassistant.core import Context, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
from homeassistant.util import dt as dt_util

from . import estimates as EST
from . import lut as LUT

_LOGGER = logging.getLogger(__name__)
MAX_LIGHT_RUNS = 3      # lights measured at once (each sends a command every few seconds)
MAX_EFFECTS = 150
FX_CURVE = [75, 50, 25, 10]
NO_FX = ("", "none", "None", "off", "Off", "solid", "Solid")
ACTIVE = ("start", "standby", "probe", "run", "fx", "paused", "listen")
SETTLE_PCT = 0.03       # three readings within 3% (or 0.15 W) count as settled
SETTLE_ABS = 0.15


def _num(x: Any) -> float | None:
    """A finite number from storage, else None (text, a list, true/false, NaN and inf are not numbers here)."""
    if isinstance(x, bool) or not isinstance(x, (int, float)):
        return None
    x = float(x)
    return x if x == x and x not in (float("inf"), float("-inf")) else None


# saved light run: what each kept value must be (None: may also be empty); a run that does not match is skipped
_KEEP_TYPES: dict[str, tuple] = {
    "steps": (list,), "i": (int,), "prev": (dict, type(None)), "standby": ("num", type(None)), "probe": (list,),
    "plan": (dict, type(None)), "res": (dict, type(None)), "repeats": (int,), "settle_s": (list,), "fx_names": (list,),
    "skip_fx": (bool,), "bridge": (str, type(None)), "started": ("num",), "rechecked": (int,), "floor_n": (int,), "checked": (bool,),
}


def _check_light(d: dict) -> None:
    """ValueError when a saved light run is damaged (wrong types, steps that are not steps, a step number past the end)."""
    for k, kinds in _KEEP_TYPES.items():
        if k not in d:
            continue
        v = d[k]
        ok = any((_num(v) is not None) if t == "num" else (isinstance(v, t) and not (t is int and isinstance(v, bool))) for t in kinds)
        if not ok:
            raise ValueError(f"{k} is {type(v).__name__}")
    steps = d.get("steps") or []
    if not all(isinstance(q, dict) and isinstance(q.get("t"), str) for q in steps):
        raise ValueError("steps")
    if not 0 <= int(d.get("i") or 0) <= len(steps):
        raise ValueError("i")
    if any(_num(x) is None for x in d.get("settle_s") or []):
        raise ValueError("settle_s")
    if "interval" in d and d["interval"] is not None and _num(d["interval"]) is None:
        raise ValueError("interval")
FLOOR_W = 0.05          # a lit light read at or below this: the plug cannot measure that low (v0.28.11), filled in at the end
DROP_BACK = 120.0       # steps finished this many seconds before the plug dropped out are measured again (it went quiet first)
CHECK_MAX = 60          # the check pass after the colors measures at most this many odd-looking cells again


class _Base:
    kind = ""

    def __init__(self, hass: HomeAssistant, rid: str, entity: str, plug: str) -> None:
        self.hass, self.id, self.entity, self.plug = hass, rid, entity, plug
        self.phase = "start"
        self.msg = ""
        self.started = time.time()

    def status(self) -> dict:
        return {"id": self.id, "kind": self.kind, "entity": self.entity, "plug": self.plug, "phase": self.phase, "msg": self.msg, "started": self.started}


class LightLearn(_Base):
    kind = "light"
    first_wait: float | None = None   # timing (tests make it short)
    quiet: float | None = None
    poll = 0.5
    fx_window: float | None = None    # seconds an effect is listened to (default: 30 s or 6 plug readings)
    ready_wait = 5.0    # after a restart: seconds to let the light settle once it answers
    ready_poll = 1.0
    late_wait = 10.0    # a light that looks off after a step: look again after this
    apply_wait: float | None = None   # seconds to wait for the light to report a step (default 8)

    def __init__(self, hass: HomeAssistant, rid: str, entity: str, plug: str, interval: float = 2.0) -> None:
        super().__init__(hass, rid, entity, plug)
        self.interval = max(0.5, min(60.0, float(interval or 2.0)))
        self.prev: dict | None = None
        self.steps: list[dict] = []
        self.i = 0
        self.cur: dict | None = None
        self.last_w: float | None = None
        self.standby: float | None = None
        self.probe: list[dict] = []
        self.plan: dict = {}
        self.res: dict = {}
        self.repeats = 0
        self.settle_s: list[float] = []
        self._go = asyncio.Event()
        self._go.set()
        self._task: asyncio.Task | None = None
        self.result: dict | None = None
        self._pauses = 0
        self.fx_names: list[str] = []
        self.skip_fx = False
        self.bridge: str | None = None
        self.on_step = None   # called after every step (the run is saved)
        self.resumed = False
        self.started_steps = 0
        self.t_steps = 0.0   # seconds spent on measured steps since start/resume (for the time left)
        self.rechecked = 0   # cells measured again (after a plug dropout or in the check pass)
        self.floor_n = 0     # cells below what the plug can read, filled in from the brightness curve
        self.checked = False   # the check pass after the colors is done
        self._done: list[tuple[float, int]] = []   # (monotonic time, step) of finished color steps: a dropout looks back at them
        self._drops: list[float] = []
        self._unsub_plug = None
        self._miss = 0   # steps in a row whose values the light did not report back (_applied)

    # ---- control ----
    def start(self) -> None:
        self._unlisten()   # gone on after an error: the listener of the run before
        self._task = self.hass.async_create_background_task(self._run(), f"lhd_learn_{self.id}")

        @callback
        def plug_changed(ev) -> None:
            ns = ev.data.get("new_state")
            if ns is None or ns.state in ("unavailable", "unknown"):
                self._drops.append(time.monotonic())
        try:
            self._unsub_plug = async_track_state_change_event(self.hass, [self.plug], plug_changed)
        except Exception:  # noqa: BLE001 - only the dropout check is lost
            self._unsub_plug = None

    def _unlisten(self) -> None:
        if self._unsub_plug:
            self._unsub_plug()
            self._unsub_plug = None

    async def pause(self) -> None:
        if self.phase in ("run", "probe", "standby", "fx"):
            self._pauses += 1
            self._go.clear()
            self.phase_before = self.phase
            self.phase = "paused"
            self.msg = "paused"
            await self._restore()

    def resume(self) -> None:
        if self.phase == "paused":
            self.phase = getattr(self, "phase_before", "run")
            self.msg = ""
            self._go.set()

    async def cancel(self) -> None:
        if self.phase not in ACTIVE or self.phase == "paused":
            self.prev = None   # finished, stopped or paused: the light was put back already, it may have been used since
        if self._task and not self._task.done():
            self._task.cancel()
        self.phase = "stopped"
        self._unlisten()
        await self._restore()

    def status(self) -> dict:
        st = super().status()
        n = len(self.steps) + (len(FX_CURVE) * 3 if self.fx_names and not any(q["t"] == "fxb" for q in self.steps) and not self.skip_fx else 0)
        left = n - self.i
        fxw = self._fxw()
        eta = sum((fxw + 3) if q["t"] in ("fx", "fxb") else (self.interval * 3 + 2) for q in self.steps[self.i:]) + (n - len(self.steps)) * (fxw + 3)
        # kalan süre: ölçülen adımların gerçek ortalamasıyla (yeterince adım varsa), renkler ve efektler ayrı
        rest = self.steps[self.i:]
        n_col = sum(1 for q in rest if q["t"] not in ("fx", "fxb"))
        n_fx = sum(1 for q in rest if q["t"] in ("fx", "fxb")) + (n - len(self.steps))
        done = self.i - self.started_steps
        per = self.t_steps / done if done >= 5 and self.t_steps > 0 else None
        eta_col = n_col * (per if per and self.phase != "fx" else self.interval * 3 + 2)
        eta_fx = n_fx * (fxw + 3)
        st.update(i=self.i, n=n, cur=self.cur, w=self.last_w, standby=self.standby, probe=self.probe, plan=self.plan, res=self.res,
                  repeats=self.repeats, eta=round(eta_col + eta_fx if left > 0 else 0), eta_col=round(eta_col), eta_fx=round(eta_fx), n_col=n_col, n_fx=n_fx,
                  every=self._interval_seen(), resumed=self.resumed, result=self.result, fx_n=len(self.fx_names), skip_fx=self.skip_fx,
                  rechecked=self.rechecked, floor_n=self.floor_n)
        return st

    # ---- saved form (goes on after a restart) ----
    KEEP = ("interval", "prev", "steps", "i", "standby", "probe", "plan", "res", "repeats", "settle_s", "fx_names", "skip_fx", "bridge", "started", "rechecked", "floor_n", "checked")

    def to_dict(self) -> dict:
        d = {k: getattr(self, k) for k in self.KEEP}
        d.update(kind="light", entity=self.entity, plug=self.plug)
        if self.phase == "done" and self.result:   # finished, not saved yet: the result waits for Save (also across a restart)
            d.update(phase="done", result=self.result)
        return d

    @classmethod
    def from_dict(cls, hass: HomeAssistant, rid: str, d: dict) -> "LightLearn":
        _check_light(d)
        r = cls(hass, rid, str(d.get("entity") or ""), str(d.get("plug") or ""), float(d.get("interval") or 2.0))
        for k in cls.KEEP:
            if k in d and k != "interval":
                setattr(r, k, d[k])
        r.res = r.res or {}
        r.resumed = bool(r.steps)
        return r

    def _interval_seen(self) -> float | None:
        """How often the plug sends a new reading (from the settle times), shown on the page."""
        v = [x for x in self.settle_s[-20:] if x > 0]
        return round(sorted(v)[len(v) // 2] / 3, 1) if v else None

    # ---- light and plug ----
    def _attrs(self) -> dict:
        st = self.hass.states.get(self.entity)
        return dict(st.attributes) if st else {}

    async def _light(self, on: bool, **data: Any) -> None:
        await self._go.wait()
        svc = "turn_on" if on else "turn_off"
        await self.hass.services.async_call("light", svc, {"entity_id": self.entity, **data}, blocking=True, context=Context())

    def _reading(self) -> tuple[float | None, Any]:
        st = self.hass.states.get(self.plug)
        if st is None:
            return None, None
        return EST.watts_of(st), getattr(st, "last_reported", None) or st.last_updated

    async def _refresh(self) -> bool:
        """Ask the plug for a reading now (Home Assistant's update_entity: Shelly, Tasmota and most plugs read again).
        A plug that only sends changes stays quiet when the watts barely change; a quiet plug can also be one that is
        dropping away (it stops sending first, Home Assistant marks it unavailable a minute or so later). A fresh reading
        tells the two apart. False: the service is not there (then the old way: the last reading counts)."""
        if not self.hass.services.has_service("homeassistant", "update_entity"):
            return False
        try:
            await asyncio.wait_for(self.hass.services.async_call("homeassistant", "update_entity", {"entity_id": self.plug}, blocking=True), 10)
        except Exception:  # noqa: BLE001 - a plug that does not answer stays quiet and the step is tried again
            pass
        return True

    def _plug_down(self) -> bool:
        st = self.hass.states.get(self.plug)
        return st is None or st.state in ("unavailable", "unknown")

    async def _settle(self, since: Any = None) -> float:
        """Wait until the plug's watts settle after a change and return them.
        Only readings sent after the command count (since): a plug that went quiet does not hand over its old number
        (v0.28.11; before, a plug dropping away gave the same watts to a row of steps). When nothing new comes, the plug
        is asked for a reading; a plug that does not answer, or goes unavailable, fails the step (tried again later)."""
        await asyncio.sleep(self.first_wait if self.first_wait is not None else min(3.0, 1.0 + self.interval / 2))
        t0 = time.monotonic()
        vals: list[float] = []
        seen = None
        last_new = t0
        asked = 0
        quiet = self.quiet if self.quiet is not None else max(8.0, self.interval * 3)
        limit = max(quiet * 2, max(60.0, self.interval * 8) if self.quiet is None else quiet * 4)
        while True:
            await self._go.wait()
            if self._plug_down():
                self._drops.append(time.monotonic())
                raise RuntimeError("plug_drop")
            w, ts = self._reading()
            now = time.monotonic()
            fresh = since is None or ts is None or ts > since
            if w is not None and fresh and ts != seen:
                seen = ts
                if not vals or abs(w - vals[-1]) > 1e-9:
                    last_new = now
                vals.append(w)
            if len(vals) >= 3:
                tail = vals[-3:]
                m = sum(tail) / 3
                if max(tail) - min(tail) <= max(SETTLE_ABS, m * SETTLE_PCT):
                    self.settle_s.append(now - t0)
                    return round(sorted(tail)[1], 2)
            if now - last_new >= quiet:     # nothing new for a while: the watts did not change, or the plug went quiet
                if asked < 4 and await self._refresh():
                    asked += 1
                    last_new = time.monotonic() - quiet + min(2.0, quiet)   # look again shortly
                    continue
                if asked >= 4 and len(vals) >= 2 and abs(vals[-1] - vals[-2]) <= max(SETTLE_ABS, vals[-1] * SETTLE_PCT):
                    self.settle_s.append(now - t0)
                    return round(vals[-1], 2)
                if asked == 0 and vals:      # no update_entity (tests, very old setups): the last fresh reading
                    self.settle_s.append(now - t0)
                    return round(vals[-1], 2)
                if asked == 0 and not vals and since is not None:
                    w0 = self._reading()[0]
                    if w0 is not None:
                        self.settle_s.append(now - t0)
                        return round(w0, 2)
            if now - t0 >= limit:
                self.repeats += 1
                if len(vals) >= 2:
                    return round(sorted(vals[-3:])[len(vals[-3:]) // 2], 2)
                raise RuntimeError("plug_silent")
            await asyncio.sleep(self.poll)

    def _fxw(self) -> float:
        return self.fx_window if self.fx_window is not None else max(30.0, self.interval * 6)

    async def _average(self, seconds: float) -> float:
        """Time-weighted average of the plug over a while (effects keep changing)."""
        await asyncio.sleep(self.first_wait if self.first_wait is not None else min(3.0, 1.0 + self.interval / 2))
        t_end = time.monotonic() + seconds
        acc = tim = 0.0
        last_t, last_w = time.monotonic(), self._reading()[0]
        while time.monotonic() < t_end:
            await self._go.wait()
            await asyncio.sleep(self.poll)
            now = time.monotonic()
            if last_w is not None:
                acc += last_w * (now - last_t)
                tim += now - last_t
            last_t, last_w = now, self._reading()[0]
        if tim <= 0:
            raise RuntimeError("plug_silent")
        return round(acc / tim, 2)

    @staticmethod
    def _snap(st: Any) -> dict:
        """How the light is now (_restore puts it back)."""
        a = st.attributes
        return {"state": st.state, "brightness": a.get("brightness"), "color_mode": a.get("color_mode"), "color_temp_kelvin": a.get("color_temp_kelvin"),
                "hs_color": list(a.get("hs_color")) if a.get("hs_color") else None, "effect": a.get("effect")}

    async def _restore(self) -> None:
        p = self.prev
        if not p:
            return
        try:
            if p["state"] != "on":
                await self.hass.services.async_call("light", "turn_off", {"entity_id": self.entity}, blocking=True)
                return
            data: dict = {"entity_id": self.entity}
            if p.get("brightness") is not None:
                data["brightness"] = p["brightness"]
            if p.get("effect") not in (None, "", "None", "off"):
                data["effect"] = p["effect"]
            elif p.get("color_mode") == "color_temp" and p.get("color_temp_kelvin"):
                data["color_temp_kelvin"] = p["color_temp_kelvin"]
            elif p.get("color_mode") in LUT.HS_MODES and p.get("hs_color"):
                data["hs_color"] = p["hs_color"]
            await self.hass.services.async_call("light", "turn_on", data, blocking=True)
        except Exception as err:  # noqa: BLE001 - the light may be gone; nothing else to do
            _LOGGER.debug("Light %s could not be restored: %s", self.entity, err)

    # ---- the run ----
    def _make_plan(self, diff: float) -> None:
        a = self._attrs()
        modes = set(a.get("supported_color_modes") or [])
        plan: dict = {"b": LUT.BRI}
        if "color_temp" in modes:
            lo = int(a.get("min_color_temp_kelvin") or 2200)
            hi = int(a.get("max_color_temp_kelvin") or 6500)
            ks = sorted({max(lo, min(hi, k)) for k in LUT.KS} | {lo, hi})
            plan["k"] = ks if len(ks) <= 7 else [ks[0]] + ks[1:-1:max(1, (len(ks) - 2) // 5)][:5] + [ks[-1]]
        if modes & set(LUT.HS_MODES):
            plan["h"] = LUT.HUES if diff >= 0.10 else LUT.HUES6     # colors that change the power a lot: a finer grid
            plan["s"] = LUT.SATS if diff >= 0.10 else [100]
        if "k" not in plan and "h" not in plan:
            plan["br"] = True
        self.fx_names = [str(e)[:60] for e in (a.get("effect_list") or []) if str(e) not in NO_FX][:MAX_EFFECTS]
        if self.fx_names:
            plan["fx"] = len(self.fx_names)
        self.plan = plan
        steps = []
        for k in plan.get("k", []):
            steps += [{"t": "ct", "k": k, "b": b} for b in LUT.BRI]
        for s in plan.get("s", []):
            for h in plan.get("h", []):
                steps += [{"t": "hs", "h": h, "s": s, "b": b} for b in LUT.BRI]
        if plan.get("br"):
            steps += [{"t": "br", "b": b} for b in LUT.BRI]
        steps += [{"t": "fx", "e": e, "b": 100} for e in self.fx_names]
        self.steps = steps
        if self.fx_names:
            self.res["fxl"] = {}
            self.res["fxc"] = {}
        if "k" in plan:
            self.res["ct"] = {"k": plan["k"], "b": LUT.BRI, "w": [[None] * len(LUT.BRI) for _ in plan["k"]]}
        if "h" in plan:
            self.res["hs"] = {"h": plan["h"], "s": plan["s"], "b": LUT.BRI, "w": [[[None] * len(LUT.BRI) for _ in plan["h"]] for _ in plan["s"]]}
        if plan.get("br"):
            self.res["br"] = {"b": LUT.BRI, "w": [None] * len(LUT.BRI)}

    def _put(self, q: dict, w: float) -> None:
        if q["t"] == "fx":
            self.res["fxl"][q["e"]] = w
            return
        if q["t"] == "fxb":
            self.res["fxc"].setdefault(q["e"], {})[str(q["b"])] = w
            return
        bi = LUT.BRI.index(q["b"])
        if w is not None and w <= FLOOR_W:
            w = None     # lit but below what the plug reads: filled in from the row at the end (_fill_floor)
        if q["t"] == "ct":
            self.res["ct"]["w"][self.plan["k"].index(q["k"])][bi] = w
        elif q["t"] == "hs":
            self.res["hs"]["w"][self.plan["s"].index(q["s"])][self.plan["h"].index(q["h"])][bi] = w
        else:
            self.res["br"]["w"][bi] = w

    async def _step(self, q: dict) -> float:
        data: dict = {"brightness_pct": q["b"]}
        if q["t"] == "ct":
            data["color_temp_kelvin"] = q["k"]
        elif q["t"] == "hs":
            data["hs_color"] = [q["h"], q["s"]]
        elif q["t"] in ("fx", "fxb"):
            data["effect"] = q["e"]
        p0 = self._pauses
        since = dt_util.utcnow()
        await self._light(True, **data)
        if q["t"] in ("ct", "hs", "br") and self._miss < 3 and not await self._applied(q):
            await self._light(True, **data)   # the light did not take it (some drop a command right after a color change): once more
            since = dt_util.utcnow()
            # a light that never reports these values exactly: after three misses in a row the check is left out for this run
            self._miss = 0 if await self._applied(q) else self._miss + 1
        w = await (self._average(self._fxw()) if q["t"] in ("fx", "fxb") else self._settle(since))
        if self._pauses != p0:   # paused in between: the light was put back, measure this step again
            return await self._step(q)
        st = self.hass.states.get(self.entity)
        if st is None or st.state != "on":   # turned off from elsewhere: stop and ask
            self.msg = "external"
            raise RuntimeError("external")
        return w

    async def _applied(self, q: dict) -> bool:
        """The light reports the brightness (and color or white tone) of the step, within a little; up to apply_wait seconds.
        A light whose state is only what was sent passes at once; that is fine, the check pass after the colors catches the rest."""
        end = time.monotonic() + (self.apply_wait if self.apply_wait is not None else 8.0)
        while True:
            a = self._attrs()
            b = a.get("brightness")
            ok = isinstance(b, (int, float)) and abs(b / 2.55 - q["b"]) <= max(3, q["b"] * 0.1)
            if ok and q["t"] == "ct":
                k = a.get("color_temp_kelvin")
                ok = not isinstance(k, (int, float)) or abs(k - q["k"]) <= max(150, q["k"] * 0.05)
            if ok and q["t"] == "hs":
                hs = a.get("hs_color")
                if isinstance(hs, (list, tuple)) and len(hs) == 2 and isinstance(hs[0], (int, float)):
                    dh = abs((hs[0] - q["h"] + 180) % 360 - 180)
                    ok = dh <= 12 or (hs[1] is not None and hs[1] < 5)
            if ok:
                return True
            if time.monotonic() >= end:
                return False
            await asyncio.sleep(max(self.poll, 0.25) if self.apply_wait is None else self.poll)

    def _ready(self) -> bool:
        """The light answers (not unavailable) and the plug sends a number."""
        st = self.hass.states.get(self.entity)
        return st is not None and st.state not in ("unavailable", "unknown") and EST.watts_of(self.hass.states.get(self.plug)) is not None

    async def _wait_ready(self, secs: int = 600) -> bool:
        """After a restart the light and the plug come up later (a light behind a bridge or MQTT can take minutes).
        A restored state of "unavailable" does not count as up."""
        for _ in range(int(secs / self.ready_poll)):
            if self._ready():
                await asyncio.sleep(self.ready_wait)   # let the light settle before the first step
                return self._ready()
            await asyncio.sleep(self.ready_poll)
        return False

    async def _step_safe(self, q: dict) -> float:
        """A step that rides out a short outage: the light or plug dropping away, or a light that reports late.
        Tried up to three times; only then the run stops (and can go on from this step later)."""
        n = plug_n = 0
        while True:
            try:
                return await self._step(q)
            except asyncio.CancelledError:
                raise
            except Exception as err:  # noqa: BLE001 - retried below
                if str(err) in ("plug_drop", "plug_silent"):
                    # the plug went quiet or away (v0.28.11): the steps just before are measured again once it is back
                    self._drops.append(time.monotonic())
                    plug_n += 1
                    if plug_n >= 10:
                        raise
                else:
                    n += 1
                    if n >= 3:
                        raise
                if self.msg == "external":
                    # turned off from elsewhere, or the light reported "on" late: look again in a moment
                    await asyncio.sleep(self.late_wait)
                    st = self.hass.states.get(self.entity)
                    if st is not None and st.state == "off" and self._ready():
                        raise
                    self.msg = ""
                if not await self._wait_ready(600):
                    raise

    async def _measure(self, on: bool, **data: Any) -> float:
        """The standby or a probe color. Paused in between: the light was put back, so it is measured again (as in _step)."""
        while True:
            p0 = self._pauses
            since = dt_util.utcnow()
            await self._light(on, **data)
            try:
                w = await self._settle(since)
            except RuntimeError:   # a pause longer than the settle limit counted as a silent plug and ended the run
                if self._pauses == p0:
                    raise
                continue
            if self._pauses == p0:
                return w

    async def _run(self) -> None:
        if self.resumed and not await self._wait_ready():
            self.phase, self.msg = "error", "no_light"
            return
        st = self.hass.states.get(self.entity)
        if st is None:
            self.phase, self.msg = "error", "no_light"
            return
        a = dict(st.attributes)
        if self.resumed:
            await self._loop()
            return
        self.prev = self._snap(st)
        try:
            self.phase = "standby"
            self.standby = await self._measure(False)
            self.last_w = self.standby
            self.phase = "probe"
            modes = set(a.get("supported_color_modes") or [])
            probe = [("white", {"color_temp_kelvin": 4000} if "color_temp" in modes else {})]
            if modes & set(LUT.HS_MODES):
                probe += [("red", {"hs_color": [0, 100]}), ("green", {"hs_color": [120, 100]}), ("blue", {"hs_color": [240, 100]})]
            for name, extra in probe:
                self.cur = {"t": "probe", "c": name}
                w = await self._measure(True, brightness_pct=100, **extra)
                self.last_w = w
                self.probe.append({"c": name, "w": w})
            ws = [p["w"] for p in self.probe]
            diff = (max(ws) - min(ws)) / max(ws) if ws and max(ws) > 0 else 0.0
            self._make_plan(diff)
            self.plan["diff"] = round(diff, 3)
        except asyncio.CancelledError:
            self.phase = "stopped"
            await self._restore()
            raise
        except Exception as err:  # noqa: BLE001 - shown on the page; the light goes back
            self.phase = "error"
            self.msg = self.msg or str(err)[:80]
            _LOGGER.info("Learning %s stopped: %s", self.entity, err)
            await self._restore()
            return
        if self.on_step:
            self.on_step()
        await self._loop()

    async def _loop(self) -> None:
        """Every step of the plan from self.i on (also after a restart)."""
        self.started_steps = self.i
        try:
            self.phase = "run"
            while self.i < len(self.steps):
                q = self.steps[self.i]
                if q["t"] in ("fx", "fxb"):
                    if self.skip_fx:
                        break
                    self.phase = "fx"
                self.cur = q
                t0 = time.monotonic()
                w = await self._step_safe(q)
                if q["t"] not in ("fx", "fxb"):
                    self.t_steps += time.monotonic() - t0
                self.last_w = w
                self._put(q, w)
                if q["t"] not in ("fx", "fxb"):
                    self._done.append((time.monotonic(), self.i))
                self.i += 1
                await self._after_drop()
                if not self.checked and q["t"] not in ("fx", "fxb") and (self.i == len(self.steps) or self.steps[self.i]["t"] in ("fx", "fxb")):
                    await self._check_pass()
                if self.on_step:
                    self.on_step()
                if self.i == len(self.steps) and self.res.get("fxl") and not any(x["t"] == "fxb" for x in self.steps) and not self.skip_fx:
                    # brightness curve of effects: the strongest, the weakest and the middle one at 75 / 50 / 25 / 10%
                    order = sorted(self.res["fxl"], key=lambda e: self.res["fxl"][e])
                    pick = list(dict.fromkeys([order[-1], order[0], order[len(order) // 2]]))
                    self.steps += [{"t": "fxb", "e": e, "b": b} for e in pick for b in FX_CURVE]
            if not self.checked:
                await self._check_pass()
            self._fill_floor()
            table = {k: v for k, v in self.res.items() if k in ("ct", "hs", "br")}
            fx = self._fx_table()
            if fx:
                table["fx"] = fx
            tb = LUT.valid_lut(table)
            lo, hi = LUT.span(tb)
            self.result = {"lut": tb, "standby": self.standby, "min": round(lo, 2), "max": round(hi, 2), "n": LUT.count(tb),
                           "settle": round(sum(self.settle_s) / len(self.settle_s), 1) if self.settle_s else None, "repeats": self.repeats,
                           "rechecked": self.rechecked, "floor": self.floor_n}
            self.phase = "done"
            self.cur = None
        except asyncio.CancelledError:
            self.phase = "stopped"
            raise
        except Exception as err:  # noqa: BLE001 - shown on the page; the light goes back
            self.phase = "error"
            self.msg = self.msg or str(err)[:80]
            _LOGGER.info("Learning %s stopped: %s", self.entity, err)
        finally:
            st = self.hass.states.get(self.entity)
            # turned off by someone during the run: it stays off (it went back on by itself a few seconds later)
            if self.phase != "paused" and not (self.phase == "error" and self.msg == "external" and st is not None and st.state == "off"):
                await self._restore()
            if self.phase in ("done", "error", "stopped"):
                self._unlisten()
            if self.on_step and self.phase in ("done", "error"):
                self.on_step()   # bitti: kayıttan düşer


    # ---- consistency (v0.28.11) ----
    def _rows(self) -> list[tuple[list, list[dict]]]:
        """Every brightness row of the table with the step behind each cell."""
        out = []
        r = self.res
        if r.get("ct"):
            for k, row in zip(self.plan["k"], r["ct"]["w"]):
                out.append((row, [{"t": "ct", "k": k, "b": b} for b in LUT.BRI]))
        if r.get("hs"):
            for s, rows in zip(self.plan["s"], r["hs"]["w"]):
                for h, row in zip(self.plan["h"], rows):
                    out.append((row, [{"t": "hs", "h": h, "s": s, "b": b} for b in LUT.BRI]))
        if r.get("br"):
            out.append((r["br"]["w"], [{"t": "br", "b": b} for b in LUT.BRI]))
        return out

    @staticmethod
    def _odd(row: list) -> set[int]:
        """Cells of a row that look wrong: the same watts at three or more brightness steps in a row (a plug that stopped
        sending), or a step that falls well below the one before it while brightness rises."""
        bad: set[int] = set()
        v = [x if isinstance(x, (int, float)) else None for x in row]
        run = 1
        for j in range(1, len(v) + 1):
            if j < len(v) and v[j] is not None and v[j - 1] is not None and v[j] > 0.5 and abs(v[j] - v[j - 1]) < 0.05:
                run += 1
                continue
            if run >= 3:
                bad.update(range(j - run, j))
            run = 1
        # düşüş: boş (prizin okuyamadığı) hücreler atlanır, bir önceki dolu hücreyle karşılaştırılır (v0.28.12; 8,2 · boş · 1,3
        # gibi bir satırda düşüş görülmüyordu). Renk değişiminden sonraki ilk adım lambanın eski gücünü alabiliyor.
        prev = None
        for j in range(len(v)):
            if v[j] is None:
                continue
            if prev is not None and v[j] < v[prev] * 0.85 - 0.2:
                bad.update((prev, j))
            prev = j
        return bad

    async def _remeasure(self, q: dict, old: float | None) -> None:
        w = await self._step_safe(q)
        self.rechecked += 1
        if old is not None and abs(w - old) > max(0.3, old * 0.05):
            w3 = await self._step_safe(q)   # the two disagree: a third one decides
            self.rechecked += 1
            w = sorted([old, w, w3])[1]
        self._put(q, w)

    async def _after_drop(self) -> None:
        """The plug dropped out: it went quiet before Home Assistant marked it, so the steps just before are measured again."""
        if not self._drops:
            return
        d = min(self._drops)
        self._drops.clear()
        redo = [i for t, i in self._done if t >= d - DROP_BACK]
        self._done = [(t, i) for t, i in self._done if t < d - DROP_BACK]
        if not redo:
            return
        if not await self._wait_ready(600):
            raise RuntimeError("plug_silent")
        for i in sorted(set(redo)):
            q = self.steps[i]
            self.cur = q
            self._put(q, await self._step_safe(q))
            self.rechecked += 1

    async def _check_pass(self) -> None:
        """After the colors: cells that look wrong are measured again (twice when the new reading disagrees)."""
        self.checked = True
        todo = []
        for row, qs in self._rows():
            for j in sorted(self._odd(row)):
                todo.append((qs[j], row[j]))
        for q, old in todo[:CHECK_MAX]:
            self.cur = q
            await self._remeasure(q, old)
            await self._after_drop()

    def _fill_floor(self) -> None:
        """Cells below what the plug reads (None): scaled down from the first readable brightness in the same row."""
        n = 0
        for row, _ in self._rows():
            j0 = next((j for j, x in enumerate(row) if isinstance(x, (int, float)) and x > FLOOR_W), None)
            for j, x in enumerate(row):
                if x is None:
                    n += 1
                    if j0 is not None and j < j0:
                        row[j] = round(row[j0] * LUT.BRI[j] / LUT.BRI[j0], 2)
                    elif j0 is not None:
                        prev = next((row[k] for k in range(j - 1, -1, -1) if isinstance(row[k], (int, float))), row[j0])
                        row[j] = prev
                    else:
                        row[j] = 0.0
        self.floor_n += n

    def _fx_table(self) -> dict | None:
        e = dict(self.res.get("fxl") or {})
        if not e:
            return None
        out: dict = {"e": e, "avg": round(sum(e.values()) / len(e), 2)}
        curves = self.res.get("fxc") or {}
        rows = []
        for name, pts in curves.items():
            top = e.get(name)
            if top and top > 0 and all(str(b) in pts for b in FX_CURVE):
                rows.append({b: pts[str(b)] / top for b in FX_CURVE})
        if rows:
            med = lambda v: sorted(v)[len(v) // 2]  # noqa: E731
            out["b"] = [float(b) for b in sorted(FX_CURVE)] + [100.0]
            out["r"] = [round(min(5.0, med([r[b] for r in rows])), 3) for b in sorted(FX_CURVE)] + [1.0]
        return out


class StateLearn(_Base):
    kind = "states"

    def __init__(self, hass: HomeAssistant, rid: str, entity: str, plug: str) -> None:
        super().__init__(hass, rid, entity, plug)
        self.acc: dict[str, list[float]] = {}   # state → [seconds, watt-seconds]
        self._t: float | None = None
        self._state: str | None = None
        self._w: float | None = None
        self._unsubs: list = []

    def start(self) -> None:
        self.phase = "run"
        self._read()
        self._t = time.monotonic()
        self._unsubs.append(async_track_state_change_event(self.hass, [self.entity, self.plug], self._changed))
        from datetime import timedelta
        self._unsubs.append(async_track_time_interval(self.hass, callback(lambda _n: self._tick()), timedelta(seconds=10)))

    def _read(self) -> None:
        st = self.hass.states.get(self.entity)
        self._state = st.state if st else None
        self._w = EST.watts_of(self.hass.states.get(self.plug))

    @callback
    def _tick(self) -> None:
        now = time.monotonic()
        if self._t is not None and self._state and self._state not in ("unavailable", "unknown") and self._w is not None:
            dt = now - self._t
            a = self.acc.setdefault(self._state, [0.0, 0.0])
            a[0] += dt
            a[1] += max(0.0, self._w) * dt
        self._t = now

    @callback
    def _changed(self, _event) -> None:
        self._tick()
        self._read()

    async def cancel(self) -> None:
        self.stop()
        self.phase = "stopped"

    def stop(self) -> None:
        if self.phase == "run":
            self._tick()
        for u in self._unsubs:
            u()
        self._unsubs = []
        if self.phase == "run":
            self.phase = "done"

    async def pause(self) -> None:
        return None

    def resume(self) -> None:
        return None

    def status(self) -> dict:
        st = super().status()
        st.update(cur=self._state, w=self._w, states={k: {"sec": round(v[0]), "avg": round(v[1] / v[0], 2) if v[0] > 0 else None} for k, v in self.acc.items()},
                  sec=round(sum(v[0] for v in self.acc.values())))
        return st


class AvgLearn(_Base):
    """An always-on device: the average of the plug since the start, from Home Assistant's records."""
    kind = "avg"

    def __init__(self, hass: HomeAssistant, rid: str, entity: str, plug: str, started: float | None = None) -> None:
        super().__init__(hass, rid, entity, plug)
        if started:
            self.started = started
        self.phase = "listen"
        self._cache: tuple[float, dict] | None = None

    def start(self) -> None:
        return None

    async def pause(self) -> None:
        return None

    def resume(self) -> None:
        return None

    async def cancel(self) -> None:
        self.phase = "stopped"

    def stop(self) -> None:
        self.phase = "done"

    async def async_stats(self) -> dict:
        if self._cache and time.time() - self._cache[0] < 60:
            return self._cache[1]
        out = await average_since(self.hass, self.plug, self.started)
        self._cache = (time.time(), out)
        return out

    def status(self) -> dict:
        st = super().status()
        st.update((self._cache[1] if self._cache else {}), w=EST.watts_of(self.hass.states.get(self.plug)), sec=round(time.time() - self.started))
        return st


async def average_since(hass: HomeAssistant, plug: str, started: float) -> dict:
    """{avg, hours, kwh, avg24, days: [{d, avg}], settled} of a power sensor since a moment (5-minute statistics,
    or its history when it keeps none)."""
    start = dt_util.utc_from_timestamp(started)
    means: list[tuple[float, float, float]] = []   # (start ts, W, seconds)
    try:
        from homeassistant.components.recorder import get_instance
        from homeassistant.components.recorder.statistics import statistics_during_period
        rows = await get_instance(hass).async_add_executor_job(statistics_during_period, hass, start, None, {plug}, "5minute", {"power": "W"}, {"mean"})
        for r in rows.get(plug) or []:
            if r.get("mean") is not None:
                t = r["start"] if isinstance(r["start"], (int, float)) else r["start"].timestamp()
                means.append((float(t), float(r["mean"]), 300.0))
    except Exception as err:  # noqa: BLE001 - no recorder or no statistics: the history below
        _LOGGER.debug("No statistics for %s: %s", plug, err)
    if not means:
        try:
            from homeassistant.components.recorder import get_instance
            from homeassistant.components.recorder.history import state_changes_during_period

            def read() -> None:   # not on the event loop: days of a 2-second plug are hundreds of thousands of rows
                hist = state_changes_during_period(hass, start, None, plug, False, False, None, True)
                pts = [(s.last_updated.timestamp(), EST.watts_of(s)) for s in hist.get(plug, [])]
                pts = [(t, w) for t, w in pts if w is not None]
                now = time.time()
                for i, (t, w) in enumerate(pts):   # time-weighted, cut into 5-minute pieces
                    t_end = pts[i + 1][0] if i + 1 < len(pts) else now
                    x = max(t, started)
                    while x < t_end:
                        y = min(t_end, x + 300)
                        means.append((x, w, y - x))
                        x = y
            await get_instance(hass).async_add_executor_job(read)
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("No history for %s: %s", plug, err)
    if not means:
        return {"avg": None, "hours": 0, "kwh": 0, "avg24": None, "days": [], "settled": False}
    def wavg(rows):
        sec = sum(d for _t, _w, d in rows)
        return (sum(w * d for _t, w, d in rows) / sec) if sec > 0 else None
    sec_all = sum(d for _t, _w, d in means)
    if sec_all <= 0:
        return {"avg": None, "hours": 0, "kwh": 0, "avg24": None, "days": [], "settled": False}
    hours = sec_all / 3600
    avg = wavg(means)
    now = time.time()
    avg24 = wavg([m for m in means if m[0] >= now - 86400])
    days: dict[str, list] = {}
    for m in means:
        days.setdefault(dt_util.as_local(dt_util.utc_from_timestamp(m[0])).date().isoformat(), []).append(m)
    settled = bool(hours >= 24 and avg24 is not None and avg > 0 and abs(avg24 - avg) / avg <= 0.03)
    return {"avg": round(avg, 2), "hours": round(hours, 1), "kwh": round(avg * hours / 1000, 3), "avg24": round(avg24, 2) if avg24 is not None else None,
            "days": [{"d": d, "avg": round(wavg(v) or 0, 2)} for d, v in sorted(days.items())][-14:], "settled": settled}


class Learning:
    """The runs of this Home Assistant (by device id). Long averages are kept across restarts (save)."""

    def __init__(self, hass: HomeAssistant, saved: dict | None = None, save=None) -> None:
        self.hass = hass
        self.runs: dict[str, _Base] = {}
        self._save = save
        self._resume: list[LightLearn] = []
        self._failed: set[str] = set()   # saved light runs that had stopped with an error
        for rid, v in (saved if isinstance(saved, dict) else {}).items():
            if not isinstance(v, dict) or not v.get("plug"):
                continue
            if not isinstance(v.get("plug"), str) or not isinstance(v.get("entity") or "", str):
                _LOGGER.warning("Saved learning run %s is damaged and was skipped (plug or device)", rid)
                continue
            if v.get("kind") == "light":   # a light run cut by a restart goes on (started once Home Assistant is up)
                try:
                    r = LightLearn.from_dict(hass, rid, v)
                except (TypeError, ValueError, KeyError, AttributeError, OverflowError) as err:
                    _LOGGER.warning("Saved learning run %s is damaged and was skipped: %s", rid, err)
                    continue
                r.on_step = self._persist
                if v.get("phase") == "done" and isinstance(v.get("result"), dict):
                    # finished before the restart: the result is kept until Save or Clear (before v0.28.9 it was lost)
                    r.result = v["result"]
                    r.phase = "done"
                    self.runs[rid] = r
                    continue
                r.phase = "start"
                self.runs[rid] = r
                self._resume.append(r)
                if v.get("phase") == "error":
                    self._failed.add(rid)
            else:
                # bozuk başlangıç zamanı (yazı, liste, NaN, sonsuz, gelecekte) kurulumu durdurmasın: o ölçüm atlanır
                started = v.get("started")
                t = time.time() if started is None or started == 0 else _num(started)
                if t is None or not 0 < t <= time.time() + 86400:
                    _LOGGER.warning("Saved learning run %s is damaged and was skipped: started=%r", rid, started)
                    continue
                self.runs[rid] = AvgLearn(hass, rid, str(v.get("entity") or ""), v["plug"], t)

    def resume_saved(self) -> None:
        """Start the light runs that were cut by a restart. A plug measures one device at a time: a run that had stopped
        with an error gives way when its plug has been moved to another device since."""
        for r in sorted(self._resume, key=lambda x: x.id in self._failed):
            if self._plug_used(r):
                r.phase, r.msg = "error", "plug_busy"
                continue
            r.start()
        self._resume = []

    def _plug_used(self, run: LightLearn) -> bool:
        waiting = [x.id for x in self._resume if x._task is None]
        return any(r is not run and r.plug == run.plug and r.phase in ACTIVE and r.id not in waiting for r in self.runs.values())

    def _persist(self) -> None:
        if self._save:
            out = {k: {"plug": r.plug, "entity": r.entity, "started": r.started} for k, r in self.runs.items() if isinstance(r, AvgLearn) and r.phase == "listen"}
            # a light run with steps left is kept also when it stopped or failed: it goes on from that step (after a restart, or with "go on")
            out.update({k: dict(r.to_dict(), **({"phase": "error"} if r.phase == "error" else {})) for k, r in self.runs.items() if isinstance(r, LightLearn) and r.steps and r.i < len(r.steps) and r.phase in ACTIVE + ("error", "stopped")})
            # a finished light run waits for Save: kept with its result
            out.update({k: r.to_dict() for k, r in self.runs.items() if isinstance(r, LightLearn) and r.phase == "done" and r.result})
            self._save(out)

    def _bridge(self, entity: str) -> str | None:
        e = er.async_get(self.hass).async_get(entity)
        return e.config_entry_id if e else None

    def start(self, rid: str, kind: str, entity: str, plug: str, interval: float = 2.0) -> _Base:
        old = self.runs.get(rid)
        if old is not None and old.phase in ACTIVE:
            raise ValueError("busy")
        if self.hass.states.get(plug) is None or EST.watts_of(self.hass.states.get(plug)) is None:
            raise ValueError("plug")
        for k, r in self.runs.items():   # a plug measures one device at a time
            if k != rid and r.plug == plug and r.phase in ACTIVE:
                raise ValueError("plug_busy")
        if kind != "avg" and self.hass.states.get(entity) is None:
            raise ValueError("entity")
        if kind == "light":
            if not entity.startswith("light."):
                raise ValueError("entity")
            lights = [r for r in self.runs.values() if isinstance(r, LightLearn) and r.phase in ACTIVE]
            if len(lights) >= MAX_LIGHT_RUNS:
                raise ValueError("too_many")
            run: _Base = LightLearn(self.hass, rid, entity, plug, interval)
            run.bridge = self._bridge(entity)
            run.on_step = self._persist
        elif kind == "avg":
            run = AvgLearn(self.hass, rid, entity, plug)
        else:
            run = StateLearn(self.hass, rid, entity, plug)
        self.runs[rid] = run
        run.start()
        self._persist()
        return run

    async def control(self, rid: str, action: str) -> None:
        r = self.runs.get(rid)
        if r is None:
            raise ValueError("unknown")
        if action == "pause":
            await r.pause()
        elif action == "resume":
            r.resume()
        elif action == "skipfx" and isinstance(r, LightLearn):
            r.skip_fx = True
        elif action == "continue" and isinstance(r, LightLearn):
            # a stopped or failed light run goes on from the step it was at
            if r.phase in ACTIVE:
                raise ValueError("busy")
            if not r.steps or r.i >= len(r.steps):
                raise ValueError("nothing")
            if self._plug_used(r):
                raise ValueError("plug_busy")   # the plug measures another device now
            st = self.hass.states.get(r.entity)
            if st is not None and st.state in ("on", "off"):
                r.prev = r._snap(st)   # how the light is now, not how it was when the run first started
            r.resumed = True
            r.msg = ""
            r.phase = "start"
            r.on_step = self._persist
            r.start()
        elif action == "cancel":
            await r.cancel()
            self.runs.pop(rid, None)
        elif action == "stop" and isinstance(r, (StateLearn, AvgLearn)):
            if isinstance(r, AvgLearn):
                await r.async_stats()
            r.stop()
        elif action == "clear":
            if r.phase in ACTIVE:
                await r.cancel()
            self.runs.pop(rid, None)
        self._persist()

    def status(self) -> dict:
        return {k: r.status() for k, r in self.runs.items()}

    async def async_status(self) -> dict:
        for r in self.runs.values():
            if isinstance(r, AvgLearn) and r.phase == "listen":
                try:
                    await r.async_stats()
                except Exception as err:  # noqa: BLE001
                    _LOGGER.debug("Average of %s failed: %s", r.plug, err)
        return self.status()

    async def async_stop(self) -> None:
        for r in list(self.runs.values()):
            if isinstance(r, AvgLearn):
                continue   # kept: it goes on after a restart
            try:
                await r.cancel()
            except Exception:  # noqa: BLE001
                pass
