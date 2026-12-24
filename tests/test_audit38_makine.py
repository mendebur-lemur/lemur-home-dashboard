"""v0.38 audit: appliance cycles, learning, pool. The quicker "suggest from history" gives the same numbers as before."""
import asyncio
import copy
import json
import math
import random
import time

import pytest
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED

from custom_components.lemur_home_dashboard import cycle as C
from custom_components.lemur_home_dashboard import cycle_ha as CYH
from custom_components.lemur_home_dashboard import learn as LRN
from custom_components.lemur_home_dashboard import pool as POOL

from . import cycle_sim as S
from .test_cycle import REC, T0, _setup
from .test_learn import _fake_light, _until, fast  # noqa: F401 - a fixture

DOMAIN = "lemur_home_dashboard"


# ---- the same results as the slow way (every kept reading looked at for every window) ----
class Slow(C.Detector):
    def mean(self, t0, t1):
        tot = sec = 0.0
        for i, sg in enumerate(self.segs):
            a, b = max(sg[0], t0), min(self._end(i, t1), t1)
            if b > a:
                tot += sg[2] * (b - a)
                sec += b - a
        return (tot / sec if sec > 0 else None), sec

    def _highs(self, t0, t1, thr):
        n, longest = 0, 0.0
        for i, sg in enumerate(self.segs):
            e = self._end(i, t1)
            if e > t0 and sg[0] < t1 and sg[2] > thr:
                n += 1
                longest = max(longest, e - sg[0])
        return n, longest

    def _last_active(self, t, thr, back, floor, blk=120.0):
        lo = max(floor, t - back)
        x = t
        while x > lo:
            a = max(lo, x - blk)
            m, sec = self.mean(a, x)
            if m is not None and sec > 20 and m > thr:
                last = a
                for i, sg in enumerate(self.segs):
                    e = min(self._end(i, x), x)
                    if e > a and sg[0] < x and sg[2] > thr:
                        last = max(last, e)
                return last
            x -= blk
        return lo


def slow_bins(samples, step):
    pts = sorted(((float(t), None if w is None or not math.isfinite(w) else max(0.0, float(w))) for t, w in samples), key=lambda x: x[0])
    b = C.percentile([w for _t, w in pts if w is not None], C.BASE_Q) or 0.0
    vals = [w for _t, w in pts]
    for i in range(1, len(pts) - 1):
        w = vals[i]
        if w is None or vals[i - 1] is None or vals[i + 1] is None:
            continue
        if w - b >= C.SPIKE_W and pts[i + 1][0] - pts[i][0] < C.SPIKE_S and vals[i - 1] < b + 30 and vals[i + 1] < b + 30:
            vals[i] = vals[i - 1]
    out = []
    x = math.floor(pts[0][0] / step) * step
    while x <= pts[-1][0]:
        tot = sec = 0.0
        gap = False
        for k, (t, _w) in enumerate(pts):
            a, e = max(x, t), min(x + step, pts[k + 1][0] if k + 1 < len(pts) else x + step)
            if e > a and vals[k] is None:
                gap = True
            elif e > a:
                tot += vals[k] * (e - a)
                sec += e - a
        out.append((x, None if sec < step * 0.5 and gap else (tot / sec if sec > 0 else None)))
        x += step
    return out


def random_plug(rng, n, iv):
    t, lvl, left, out = T0 + rng.random() * 10, 0.0, 0.0, []
    for _ in range(n):
        if left <= 0:
            lvl, left = rng.choice((0, 0, 3, 40, 300, 1700, None, rng.random() * 100)), rng.expovariate(1 / rng.choice((60, 600, 2500)))
        r = rng.random()
        out.append((t, None if lvl is None or r < .01 else 1714.0 if r < .015 else round(max(0, lvl + rng.uniform(-2, 2)), 1)))
        d = 0 if rng.random() < .02 else iv * rng.uniform(.5, 1.5)
        t += d
        left -= d
    return out


@pytest.mark.parametrize("seed", range(8))
def test_quick_windows_give_the_same(seed, monkeypatch):
    rng = random.Random(seed)
    pts = random_plug(rng, 700, rng.choice((2, 10, 30)))
    assert C.bins(pts, 10.0) == slow_bins(pts, 10.0) and C.bins(pts, 60.0) == slow_bins(pts, 60.0)
    if seed % 2:
        m, _i0 = S.real(1 + seed // 2 % 2, 10, 25)
        pts = S.changes(S.series(m, T0, seed))[::3]
    for kind in C.KINDS[seed % 5:][:2]:
        p, r = C.params({"kind": kind}), []
        for cls in (C.Detector, Slow):
            d = cls(p, {"base": 0.0})
            r.append((S.feed(d, pts, until=pts[-1][0] + 1800), d.rt))
        assert r[0] == r[1]
    cfg = {"kind": C.KINDS[seed % 5]}
    quick = C.suggest(pts, cfg, pts[-1][0])
    monkeypatch.setattr(C, "Detector", Slow)
    assert quick == C.suggest(pts, cfg, pts[-1][0])


# ---- cycles in Home Assistant ----
async def test_message_waits_for_the_notify_services(hass: HomeAssistant, hass_ws_client, setup_lhd):
    """A cycle that ends while Home Assistant starts (back after a power cut): the phones' services come later."""
    ws, calls, tr = await _setup(hass, hass_ws_client)
    hass.services.async_remove("notify", "telefon")
    tr.det.rt.update(state="running", phase="main", start=time.time() - 9 * 3600, wh=800.0, wh_all=800.0, cost=0.0, hi_t=time.time() - 8 * 3600)
    hass.set_state(CoreState.starting)
    tr.tick(time.time())   # over max_h
    await hass.async_block_till_done()
    assert tr.det.state == "done" and calls == []

    async def late(call):
        calls.append(("telefon", call.data["message"]))
    hass.services.async_register("notify", "telefon", late)
    hass.set_state(CoreState.running)
    hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
    await hass.async_block_till_done()
    msgs = [c[1] for c in calls if c[0] == "telefon"]
    assert len(msgs) == 1 and "bitti ·" in msgs[0], calls   # not "still not emptied" in the same second
    tr.tick(time.time() + 1810)
    await hass.async_block_till_done()
    assert len([c for c in calls if c[0] == "telefon"]) == 2 and "hâlâ" in calls[-1][1]


async def test_unavailable_notify_entity_is_an_error(hass: HomeAssistant, hass_ws_client, setup_lhd):
    """Home Assistant skips an unavailable notify entity without an error: "Deneme gönder" said it was sent."""
    ws, calls, tr = await _setup(hass, hass_ws_client)
    hass.states.async_set("notify.tablet", "unavailable")
    res = await hass.data[DOMAIN].cycles.async_send(["notify.tablet", "notify.telefon"], "x")
    assert [(x["target"], x["ok"]) for x in res] == [("notify.tablet", False), ("notify.telefon", True)]


@pytest.mark.parametrize("after_min,state", [(3, "idle"), (-20, "done")])
async def test_door_opened_in_the_end_wait(hass: HomeAssistant, hass_ws_client, setup_lhd, after_min, state):
    """A washer is emptied 3 minutes after it stopped, before the 10 quiet minutes are over: "Bitti" then stayed and the
    reminder came for an empty machine. The door in the middle of the wash still does not count."""
    rec = copy.deepcopy(REC)
    rec["cycle"].update(kind="washer")
    ws, calls, tr = await _setup(hass, hass_ws_client, rec)
    d = tr.det
    d.segs.clear()
    d.known = None
    t0 = time.time() - 4 * 3600
    stop = t0 + 3600
    door = stop + after_min * 60
    sent = False
    for k in range(int(5400 / 10)):
        t = t0 + k * 10
        if not sent and t >= door:
            sent = True
            tr._early("door", t)
        tr.handle(d.feed(t, 300 + k % 7 if 600 <= t - t0 < 3600 else 1.0))
        tr.tick(t)
    await hass.async_block_till_done()
    assert d.rt["count"] == 1 and d.state == state and "opened" not in d.rt
    n = len(calls)
    tr.tick(time.time() + 7200)
    await hass.async_block_till_done()
    assert (len(calls) > n) == (state == "done")   # the reminder


async def test_door_event_reaches_the_end_wait(hass: HomeAssistant, hass_ws_client, setup_lhd):
    ws, calls, tr = await _setup(hass, hass_ws_client)
    tr.det.rt.update(state="running", phase="main", start=time.time() - 3000, wh=500.0, hi_t=time.time() - 200)
    hass.states.async_set("binary_sensor.bulasik_kapi", "on")
    await hass.async_block_till_done()
    assert tr.det.state == "running" and tr.det.rt["opened"][0] == "door"


def test_damaged_cycle_record():
    """A damaged stored number stopped the whole setup (feed runs in it) or every reading after it."""
    rt = {"state": "running", "start": T0, "wh": "x", "wh_all": None, "cost": [], "hi_t": "a", "ring": [1, "b", None], "count": "3", "avg_min": {}, "base": "z", "last": 5}
    d = C.Detector(C.params({"kind": "washer"}), rt)
    for k in range(60):
        d.feed(T0 + 60 + k * 30, 300.0 + k)
    assert d.state == "running" and d.rt["wh"] > 0 and d.rt["ring"] == [1] and d.live(T0 + 2000)["kwh"] > 0
    assert C.Detector(C.params({}), {"state": "running", "start": "x"}).state == "idle"
    good = {"state": "done", "start": T0, "wh": 1.5, "wh_all": 2.0, "cost": 0.0, "hi_t": T0, "tail_since": None, "ring": [1.0, 2], "count": 3, "avg_min": 50.0, "base": 1.1, "last": {"min": 5}}
    assert C.Detector(C.params({}), copy.deepcopy(good)).rt == dict(good)


# ---- learning ----
def watts(a):
    return round(1 + 9 * a.get("brightness", 255) / 255, 2)


async def test_pause_in_standby_measures_it_again(hass: HomeAssistant, fast, monkeypatch):  # noqa: F811
    """Paused while the standby is read: the light goes back on, and its 10 W became the light's standby."""
    calls = await _fake_light(hass, ["brightness"], watts)
    hass.states.async_set("light.x", "on", {"supported_color_modes": ["brightness"], "brightness": 255})
    monkeypatch.setattr(LRN.LightLearn, "first_wait", 0.1)
    L = LRN.Learning(hass)
    r = L.start("d", "light", "light.x", "sensor.p", 1)
    assert await _until(lambda: r.phase == "standby" and ("off", {"entity_id": "light.x"}) in calls)
    await L.control("d", "pause")
    assert hass.states.get("sensor.p").state == "10.0"
    await asyncio.sleep(0.15)
    r.first_wait = 0.0
    await L.control("d", "resume")
    assert await _until(lambda: r.phase in ("done", "error"))
    assert r.phase == "done", r.msg
    assert r.result["standby"] == 0.3 and r.probe[0]["w"] == 10.0


async def test_finished_run_leaves_the_light_alone_on_reload(hass: HomeAssistant, fast):  # noqa: F811
    """A finished run waiting for Save, then a reload of the integration: the light was switched again, hours later."""
    calls = await _fake_light(hass, ["brightness"], watts)
    hass.states.async_set("light.x", "on", {"supported_color_modes": ["brightness"], "brightness": 100})
    L = LRN.Learning(hass)
    r = L.start("d", "light", "light.x", "sensor.p", 1)
    assert await _until(lambda: r.phase == "done")
    await hass.async_block_till_done()
    hass.states.async_set("light.x", "off", {"supported_color_modes": ["brightness"]})
    n = len(calls)
    await L.async_stop()
    assert len(calls) == n and hass.states.get("light.x").state == "off"


async def test_light_turned_off_by_someone_stays_off(hass: HomeAssistant, fast):  # noqa: F811
    calls = await _fake_light(hass, ["brightness"], watts)
    hass.states.async_set("light.x", "on", {"supported_color_modes": ["brightness"], "brightness": 100})
    L = LRN.Learning(hass)
    r = L.start("d", "light", "light.x", "sensor.p", 1)
    assert await _until(lambda: r.phase == "run")
    orig = r._settle

    async def settle_then_off(since=None):
        v = await orig(since)
        hass.states.async_set("light.x", "off", {"supported_color_modes": ["brightness"]})
        return v
    r._settle = settle_then_off
    assert await _until(lambda: r.phase == "error")
    await asyncio.sleep(0.02)
    assert r.msg == "external" and hass.states.get("light.x").state == "off"
    assert r._unsub_plug is None
    # gone on later: at the end the light is as it was then (off), not as before the first start
    r._settle = orig
    await L.control("d", "continue")
    assert await _until(lambda: r.phase == "done")
    await asyncio.sleep(0.02)
    assert hass.states.get("light.x").state == "off"


async def test_plug_moved_to_another_device(hass: HomeAssistant, fast):  # noqa: F811
    """A run stopped with an error, its plug was moved to another light: "go on" and a restart measured both on one plug."""
    await _fake_light(hass, ["brightness"], watts)
    saved = {}
    L = LRN.Learning(hass, None, lambda x: (saved.clear(), saved.update(json.loads(json.dumps(x)))))
    a = L.start("a", "light", "light.x", "sensor.p", 1)
    assert await _until(lambda: a.phase == "run" and a.i >= 1)
    a._task.cancel()
    await asyncio.sleep(0.02)
    a.phase, a.msg = "error", "plug_silent"
    hass.states.async_set("light.y", "on", {"supported_color_modes": ["brightness"], "brightness": 100})
    L.runs["b"] = b = LRN.LightLearn(hass, "b", "light.y", "sensor.p")
    b.steps, b.phase = copy.deepcopy(a.steps), "run"
    with pytest.raises(ValueError, match="plug_busy"):
        await L.control("a", "continue")
    L._persist()
    assert set(saved) == {"a", "b"}
    L2 = LRN.Learning(hass, saved, None)
    L2.resume_saved()
    assert L2.runs["a"].phase == "error" and L2.runs["a"].msg == "plug_busy" and L2.runs["a"]._task is None
    assert L2.runs["b"]._task is not None
    await L2.async_stop()
    # alone it still goes on after a restart
    L3 = LRN.Learning(hass, {"a": saved["a"]}, None)
    L3.resume_saved()
    assert L3.runs["a"]._task is not None
    await L3.async_stop()


async def test_state_learn_ticks_on_the_event_loop(hass: HomeAssistant, monkeypatch):
    """The 10-second tick ran in a worker thread, next to the readings on the event loop."""
    import threading
    from datetime import timedelta

    from homeassistant.util import dt as dt_util
    from pytest_homeassistant_custom_component.common import async_fire_time_changed
    hass.states.async_set("media_player.tv", "playing")
    hass.states.async_set("sensor.p", "95", {"unit_of_measurement": "W"})
    seen = []
    orig = LRN.StateLearn._tick
    monkeypatch.setattr(LRN.StateLearn, "_tick", lambda self: (seen.append(threading.get_ident()), orig(self))[1])
    L = LRN.Learning(hass)
    L.start("tv", "states", "media_player.tv", "sensor.p")
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=11))
    await hass.async_block_till_done(wait_background_tasks=True)
    assert seen and set(seen) == {threading.get_ident()}
    await L.async_stop()


# ---- the pool ----
class _Slow:
    """A download that arrives in pieces: read(n) returns only what is there, like the real one."""
    status = 200

    def __init__(self, body):
        from aiohttp import StreamReader
        from unittest.mock import Mock
        self.content = StreamReader(Mock(_reading_paused=False), 2 ** 16, loop=asyncio.get_running_loop())
        self._body = body

    async def _fill(self):
        for i in range(0, len(self._body), 30000):
            self.content.feed_data(self._body[i:i + 30000])
            await asyncio.sleep(0)
        self.content.feed_eof()

    async def __aenter__(self):
        self._t = asyncio.create_task(self._fill())
        return self

    async def __aexit__(self, *a):
        self._t.cancel()


async def test_pool_reads_a_large_file_to_the_end(hass: HomeAssistant, monkeypatch):
    """The open library's list is over 1 MB: only its first piece was read, the JSON was cut, nothing was ever found."""
    lib = {"manufacturers": [{"name": f"m{i}", "models": [{"id": f"x{j}"} for j in range(20)]} for i in range(1500)]}
    body = json.dumps(lib).encode()

    class Sess:
        def get(self, url, **k):
            return _Slow(body)
    monkeypatch.setattr(POOL, "async_get_clientsession", lambda h: Sess())
    monkeypatch.setattr(POOL, "_CACHE", {})
    assert len(body) > 300_000 and await POOL._get(hass, "http://x/a", 60) == lib
    monkeypatch.setattr(POOL, "MAX_BYTES", 100_000)
    assert await POOL._get(hass, "http://x/b", 60) is None
