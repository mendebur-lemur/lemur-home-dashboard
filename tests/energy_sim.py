"""A day of the power and kWh sensors without Home Assistant's loop: a fake clock, state machine and timers drive the
real entity classes of sensor.py. Counts the rows each sensor would write (tests/test_audit38_sensor.py)."""
import heapq
import random
from collections import Counter, deque
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import patch

from custom_components.lemur_home_dashboard import sensor as S

T0 = datetime(2026, 12, 1, 0, 0, 0, tzinfo=timezone.utc)
W, KWH = {"unit_of_measurement": "W"}, {"unit_of_measurement": "kWh"}


class Sim:
    def __init__(self, ests, cats=(), rooms=None, settings=None, start=0.0):
        self.t = start
        self.states, self.rows, self.log = {}, Counter(), {}
        self._subs, self._q, self._timers, self._n = {}, deque(), [], 0
        self.hass = SimpleNamespace(states=self.states, config=SimpleNamespace(language="tr"), data={})
        self.data = SimpleNamespace(hass=self.hass, estimates=lambda: ests, ecats=lambda: list(cats), data={"settings": settings or {}})
        self.rooms = rooms or {}
        self.ents = []

    # ---- what sensor.py uses of Home Assistant ----
    def _track(self, _hass, ids, cb):
        for i in ids:
            self._subs.setdefault(i, []).append(cb)
        return lambda: [self._subs[i].remove(cb) for i in ids if cb in self._subs.get(i, [])]

    def _later(self, _hass, delay, cb):
        self._n += 1
        item = [self.t + delay, self._n, cb]
        heapq.heappush(self._timers, item)
        return lambda: item.__setitem__(2, None)

    def __enter__(self):
        clock = SimpleNamespace(monotonic=lambda: 1000.0 + self.t)
        utc = lambda: T0 + timedelta(seconds=self.t)   # noqa: E731
        dt = SimpleNamespace(utcnow=utc, now=utc, as_local=lambda x: x)
        self._p = [patch.object(S, "async_track_state_change_event", self._track), patch.object(S, "async_call_later", self._later),
                   patch.object(S, "time", clock), patch.object(S, "dt_util", dt), patch.object(S, "area_of", lambda _h, k, _e: self.rooms.get(k)),
                   patch.object(S._RoomMixin, "_room_name", lambda e: e.area_id),
                   patch.object(S, "ENERGY_WRITE_S", REAL["ENERGY_WRITE_S"]), patch.object(S, "ENERGY_IDLE_S", REAL["ENERGY_IDLE_S"])]
        for p in self._p:
            p.start()
        return self

    def __exit__(self, *_):
        for p in self._p:
            p.stop()

    # ---- driving ----
    def set(self, eid, val, attrs=W):
        old = self.states.get(eid)
        if old is not None and old.state == str(val) and old.attributes == attrs:
            return
        new = SimpleNamespace(entity_id=eid, state=str(val), attributes=attrs)
        self.states[eid] = new
        self.rows[eid] += 1
        self.log.setdefault(eid, []).append((self.t, val))
        if eid in self._subs:
            self._q.append((eid, SimpleNamespace(data={"entity_id": eid, "old_state": old, "new_state": new})))

    def flush(self):
        while self._q:
            eid, ev = self._q.popleft()
            for cb in list(self._subs.get(eid, [])):
                cb(ev)

    def add(self, ent):
        ent.hass = self.hass
        attrs = W if ent.entity_id.endswith("_power") else KWH
        ent.async_write_ha_state = lambda: self.set(ent.entity_id, ent.native_value, attrs)
        if hasattr(ent, "_step"):
            ent._t, ent._w = S.dt_util.utcnow(), ent._watts()
            ent._relink(ent._linked_changed)
        else:
            if hasattr(ent, "_baseline"):
                ent._baseline()
            if hasattr(ent, "_day"):
                ent._day = S.dt_util.now().date()
            ent._relink(ent._changed if hasattr(ent, "_changed") else ent._linked_changed)
        self.ents.append(ent)
        ent.async_write_ha_state()
        self.flush()
        return ent

    def run_to(self, t):
        while self._timers and self._timers[0][0] <= t:
            due, _n, cb = heapq.heappop(self._timers)
            if cb is None:
                continue
            self.t = max(self.t, due)
            cb(None)
            self.flush()
        self.t = t

    def tick(self):
        for e in self.ents:
            for f in ("_tick", "_daily_tick"):
                if hasattr(e, f):
                    getattr(e, f)()
        self.flush()


REAL = {k: getattr(S, k) for k in ("ENERGY_WRITE_S", "ENERGY_IDLE_S")}   # conftest sets them to 0 for the other tests

ESTS = {
    "pc": {"name": "PC prizi", "kind": "meas", "sensor": "sensor.pc_w", "inside": ["led"], "cat": "pc"},
    "led": {"name": "Şerit", "kind": "light", "entity": "light.led", "idle": 0.4, "min": 2, "max": 20, "cat": "isik"},
    "tavan": {"name": "Tavan", "kind": "light", "entity": "light.tavan", "idle": 0.4, "min": 1, "max": 9, "cat": "isik"},
    "buz": {"name": "Buzdolabı", "kind": "meas", "sensor": "sensor.buz_w", "cat": "mutfak"},
}
CATS = [{"id": "pc", "name": "PC"}, {"id": "isik", "name": "Işık"}, {"id": "mutfak", "name": "Mutfak"}]
ROOMS = {"pc": "calisma", "led": "calisma", "tavan": "salon", "buz": "mutfak"}


def home(sim):
    d = sim.data
    for k in ("led", "tavan"):
        sim.add(S.EstimatePowerSensor(d, k))
    for k in ESTS:
        sim.add(S.EstimateEnergySensor(d, k))
    sim.add(S.NetPowerSensor(d, "pc"))
    sim.add(S.NetEnergySensor(d, "pc"))
    for c in CATS:
        sim.add(S.CategoryPowerSensor(d, c["id"]))
        sim.add(S.CategoryEnergySensor(d, c["id"]))
    for a in ("calisma", "salon", "mutfak"):
        sim.add(S.RoomPowerSensor(d, a))
        sim.add(S.RoomEnergySensor(d, a))
    sim.add(S.HomePowerSensor(d))
    sim.add(S.HomeEnergySensor(d))


def light(on, bri=255):
    return ("on", {"brightness": bri}) if on else ("off", {})


def day(hours=24, plug_s=2, seed=7):
    """The measured home: a computer's plug reporting every 2 s (night asleep, idle, working with jumps), a light on that
    plug, another light, a fridge. Returns (sim, true kWh of the plug's rest, of the lights, of the fridge)."""
    rnd = random.Random(seed)
    sim = Sim(ESTS, CATS, ROOMS)
    true = Counter()
    with sim:
        cur = {"pc": 2.5, "led": 0.4, "tavan": 0.4, "buz": 0.9}
        led_on = tavan_on = False
        level = 95.0
        sim.states["sensor.pc_w"] = SimpleNamespace(state="2.5", attributes=W)
        sim.states["sensor.buz_w"] = SimpleNamespace(state="0.9", attributes=W)
        sim.states["light.led"] = SimpleNamespace(state="off", attributes={})
        sim.states["light.tavan"] = SimpleNamespace(state="off", attributes={})
        home(sim)
        end = int(hours * 3600)
        for t in range(plug_s, end + 1, plug_s):
            for k, w in (("net", max(0.0, cur["pc"] - cur["led"])), ("led", cur["led"]), ("tavan", cur["tavan"]), ("buz", cur["buz"])):
                true[k] += w * plug_s / 3.6e6
            sim.run_to(t)
            h = t / 3600 % 24
            if t % 1800 == 0 and rnd.random() < 0.5:
                led_on = not led_on
                s = light(led_on, rnd.choice((80, 160, 255)))
                sim.set("light.led", *s)
                cur["led"] = S.EST.power(ESTS["led"], sim.states["light.led"])
                sim.flush()
            if t % 1200 == 0 and rnd.random() < 0.5:
                tavan_on = not tavan_on
                sim.set("light.tavan", *light(tavan_on))
                cur["tavan"] = S.EST.power(ESTS["tavan"], sim.states["light.tavan"])
                sim.flush()
            if h < 7:
                base = 2.5 + rnd.uniform(-0.1, 0.1)
            elif h < 10 or h >= 22:
                base = 95 * rnd.gauss(1, 0.012)
            else:
                if rnd.random() < 0.15:
                    level = rnd.uniform(110, 280)
                base = level * rnd.gauss(1, 0.04)
            cur["pc"] = round(base + (cur["led"] if led_on else 0.4), 1)
            sim.set("sensor.pc_w", cur["pc"])
            sim.flush()
            if t % 10 == 0:
                cur["buz"] = round(82 * rnd.gauss(1, 0.01), 1) if (t // 1500) % 2 else 0.9
                sim.set("sensor.buz_w", cur["buz"])
                sim.flush()
            if t % 60 == 0:
                sim.tick()
        for e in sim.ents:   # counted and written up to the last second (the categories add up what is written)
            if hasattr(e, "_step"):
                e._step()
                e.async_write_ha_state()
        sim.flush()
    return sim, true


if __name__ == "__main__":
    import time
    a = time.time()
    s, tr = day()
    print("saniye", round(time.time() - a, 1))
    for k, v in s.rows.most_common():
        if k.startswith("sensor.lhd_"):
            print(f"{k:32} {v:6} / 24 sa  {v / 4:7.0f} / 6 sa")
    print("toplam", sum(v for k, v in s.rows.items() if k.startswith("sensor.lhd_")))
    for e in s.ents:
        if hasattr(e, "_kwh"):
            print(e.entity_id, round(e._kwh, 5))
    print({k: round(v, 5) for k, v in tr.items()})
