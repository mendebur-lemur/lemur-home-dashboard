"""Audit 0.38, sensors: fewer rows without losing kWh or making a switch late, and what a restart may count twice."""
import random

import pytest

from custom_components.lemur_home_dashboard import sensor as S

from . import energy_sim as SIM
from .test_cat_energy_glitch import _cat


@pytest.mark.parametrize("vals,want", [
    (("0", "30.5", "30.6"), 0.1),        # after a restart the plug says 0 until it has its real counter
    (("0", "0.2", "0.5"), 0.5),          # a counter that really starts from 0
])
async def test_first_reading_zero_is_not_a_counter(hass, hass_ws_client, setup_lhd, vals, want):
    feed, seen = await _cat(hass, hass_ws_client, start="unavailable")
    assert abs(await feed(*vals) - want) < 1e-6, seen


async def test_category_write_just_after_boot(hass, setup_lhd, monkeypatch):
    """The computer started less than ENERGY_WRITE_S ago: the room's first kWh does not fail."""
    monkeypatch.setattr(S, "ENERGY_WRITE_S", 60.0)
    e = S.RoomEnergySensor(hass.data["lemur_home_dashboard"], "salon")
    e.hass = hass
    writes = []
    e.async_write_ha_state = lambda: writes.append(1)
    monkeypatch.setattr(S.time, "monotonic", lambda: 20.0)
    e._write_energy()
    e._ew_cancel()


# ---- fewer rows, nothing lost (a day of a noisy home, tests/energy_sim.py) ----
def _written(log):
    """kWh as Home Assistant's statistics count it from the rows of a total_increasing sensor."""
    s = p = 0.0
    for _t, v in log:
        s += v - p if v >= p else v
        p = v
    return s


def _mean(log, end):
    pts = log + [(end, 0.0)]
    return sum(v * (pts[i + 1][0] - t) for i, (t, v) in enumerate(log)) / (end - log[0][0])


def test_a_noisy_day_keeps_every_kwh_with_far_fewer_rows():
    sim, true = SIM.day(24)
    want = {"sensor.lhd_pc_net_energy": true["net"], "sensor.lhd_kat_pc_energy": true["net"], "sensor.lhd_led_energy": true["led"],
            "sensor.lhd_kat_isik_energy": true["led"] + true["tavan"], "sensor.lhd_buz_energy": true["buz"]}
    got = {e.entity_id: e._kwh for e in sim.ents if hasattr(e, "_kwh")}
    for k, w in want.items():
        assert abs(got[k] - w) < 0.001 * w, (k, got[k], w)
    home = sum(true.values())
    assert abs(_written(sim.log["sensor.lhd_ev_energy"]) - home) < 0.002 * home          # the rows themselves, over midnight
    assert abs(_mean(sim.log["sensor.lhd_ev_power"], 86400) * 24 / 1000 - home) < 0.01 * home   # the mean power of the rows
    # before (THROTTLE_S = 5): 16 993, 16 475, 16 475, 16 448 rows of power, 2 629 of kWh
    for k in ("ev", "pc_net", "kat_pc", "oda_calisma"):
        assert sim.rows[f"sensor.lhd_{k}_power"] < 7000, (k, sim.rows[f"sensor.lhd_{k}_power"])
    assert all(n <= 1445 for k, n in sim.rows.items() if k.endswith("_energy"))             # one a minute at most


def _noisy(sim, seconds, w=1500.0, rnd=random.Random(3)):
    end = sim.t + seconds
    while sim.t < end:
        sim.run_to(min(end, sim.t + 2))
        sim.set("sensor.pc_w", round(w * rnd.gauss(1, 0.04), 1))
        sim.flush()


def _start(**st):
    sim = SIM.Sim(SIM.ESTS, SIM.CATS, SIM.ROOMS)
    for k, v in {"sensor.pc_w": "1500", "sensor.buz_w": "0.9", **st}.items():
        sim.states[k] = SIM.SimpleNamespace(state=v, attributes=SIM.W)
    for k in ("light.led", "light.tavan"):
        sim.states[k] = SIM.SimpleNamespace(state="off", attributes={})
    return sim


def test_a_small_light_shows_in_the_total_within_a_second():
    """9 W on top of a noisy 1500 W (under 2 %), at any moment of the plug's own writes."""
    with _start() as sim:
        SIM.home(sim)
        _noisy(sim, 20)
        on = False
        for n in range(30):
            _noisy(sim, 37 + (n % 11) * 0.7)
            on = not on
            t = sim.t
            sim.set("light.tavan", *SIM.light(on))
            sim.flush()
            sim.run_to(t + 1.01)
            for k in ("tavan", "kat_isik", "oda_salon", "ev"):
                at = sim.log[f"sensor.lhd_{k}_power"][-1][0]
                assert t <= at <= t + 1.01, (n, k, at - t)


def test_switched_off_plug_is_zero_at_once_and_the_last_value_is_written():
    with _start(**{"sensor.buz_w": "900"}) as sim:
        SIM.home(sim)
        for w in ("905", "0"):
            sim.run_to(sim.t + 2)
            sim.set("sensor.buz_w", w)
            sim.flush()
        assert sim.log["sensor.lhd_kat_mutfak_power"][-1] == (sim.t, 0.0)
        for w in ("60", "60.3", "60.6"):                       # small moves, then silence
            sim.run_to(sim.t + 2)
            sim.set("sensor.buz_w", w)
            sim.flush()
        sim.run_to(sim.t + 30)
        assert sim.log["sensor.lhd_kat_mutfak_power"][-1][1] == 60.6


def test_a_plug_flickering_around_zero_does_not_write_every_reading():
    with _start() as sim:
        SIM.home(sim)
        for n in range(1800):                                  # an hour of 0 / 3 W every 2 s
            sim.run_to(sim.t + 2)
            sim.set("sensor.buz_w", "3" if n % 2 else "0")
            sim.flush()
    assert sim.rows["sensor.lhd_kat_mutfak_power"] < 600       # every reading: 1800


def test_light_on_a_shared_plug_does_not_dip_the_rest():
    """The light's watts are known at once, the plug's next reading comes later: the rest stays as it was."""
    with _start(**{"sensor.pc_w": "100.4"}) as sim:
        SIM.home(sim)
        sim.run_to(60)
        sim.set("sensor.pc_w", "100.5")
        sim.flush()
        sim.run_to(120)
        sim.set("light.led", *SIM.light(True))
        sim.flush()
        sim.run_to(121.5)
        sim.set("sensor.pc_w", "120.1")
        sim.flush()
        sim.run_to(180)
    assert all(99 < v < 101 for _t, v in sim.log["sensor.lhd_pc_net_power"])
    assert sim.log["sensor.lhd_ev_power"][-1][1] > 118


def test_last_kwh_of_the_day_is_written_before_the_reset():
    with _start() as sim:
        e = sim.add(S.RoomEnergySensor(sim.data, "mutfak"))
        sim.set("sensor.lhd_buz_energy", 5.0, SIM.KWH)
        sim.flush()
        for t, v in ((86300, 5.4), (86390, 5.5), (86395, 5.6)):
            sim.run_to(t)
            sim.set("sensor.lhd_buz_energy", v, SIM.KWH)
            sim.flush()
        sim.run_to(86405)
        sim.tick()
    rows = [round(v, 3) for _t, v in sim.log[e.entity_id]]
    assert max(rows) == 0.6 and rows[-1] == 0


async def test_device_of_a_removed_appliance_goes(hass, hass_ws_client, setup_lhd):
    from homeassistant.helpers import device_registry as dr
    hass.states.async_set("sensor.m_w", "2", {"unit_of_measurement": "W"})
    ws = await hass_ws_client(hass)
    names = []
    for i, cyc in enumerate(({"cycle": {"on": True, "kind": "washer"}}, {}), 1):
        await ws.send_json({"id": i, "type": "lemur_home_dashboard/set", "key": "estimates", "value": {"m": {"name": "M", "kind": "meas", "sensor": "sensor.m_w", **cyc}}})
        assert (await ws.receive_json())["success"]
        await hass.async_block_till_done()
        names.append([d.name for d in dr.async_entries_for_config_entry(dr.async_get(hass), setup_lhd.entry_id)])
    assert names == [["M"], []]
