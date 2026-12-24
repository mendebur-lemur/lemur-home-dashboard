"""Server audit after 0.37.0b1: downloads that arrive in pieces, several lights in one control call."""
import asyncio
import json
from unittest import mock

from aiohttp import StreamReader
from homeassistant.core import callback

from custom_components.lemur_home_dashboard import pool as POOL
from custom_components.lemur_home_dashboard import twins as TW

DOMAIN = "lemur_home_dashboard"


class _Resp:
    """A response whose body comes in network-sized pieces, as from the internet (the usual mock has it all at once)."""

    status = 200

    def __init__(self, body: bytes, piece: int) -> None:
        self.content = StreamReader(mock.Mock(_reading_paused=False), limit=2**16)
        self._body, self._piece = body, piece

    async def _feed(self) -> None:
        for i in range(0, len(self._body), self._piece):
            self.content.feed_data(self._body[i:i + self._piece])
            await asyncio.sleep(0)
        self.content.feed_eof()

    async def __aenter__(self):
        self._task = asyncio.create_task(self._feed())
        return self

    async def __aexit__(self, *_a):
        self._task.cancel()


class _Sess:
    def __init__(self, body: bytes, piece: int = 1400) -> None:
        self.body, self.piece = body, piece

    def get(self, _url, timeout=None):
        return _Resp(self.body, self.piece)


async def test_pool_download_in_pieces_is_read_whole(hass, monkeypatch):
    POOL._CACHE.clear()
    lib = {"models": {f"m{i}": {"model": "x" * 200} for i in range(400)}}
    monkeypatch.setattr(POOL, "async_get_clientsession", lambda _h: _Sess(json.dumps(lib).encode()))
    assert await POOL._get(hass, "https://x/lib.json", 60) == lib
    raw = bytes(range(256)) * 40
    monkeypatch.setattr(POOL, "async_get_clientsession", lambda _h: _Sess(raw))
    assert await POOL._get(hass, "https://x/ct.csv.gz", 60, binary=True) == raw
    POOL._CACHE.clear()


async def test_pool_download_stops_at_the_limit(hass, monkeypatch):
    POOL._CACHE.clear()
    monkeypatch.setattr(POOL, "MAX_BYTES", 5000)
    monkeypatch.setattr(POOL, "async_get_clientsession", lambda _h: _Sess(b"[" + b"1," * 5000 + b"1]"))
    assert await POOL._get(hass, "https://x/big.json", 60) is None
    monkeypatch.setattr(POOL, "async_get_clientsession", lambda _h: _Sess(b"{not json"))
    assert await POOL._get(hass, "https://x/bad.json", 60) is None
    POOL._CACHE.clear()


async def test_control_a_silent_light_does_not_hold_back_the_others(hass, setup_lhd, monkeypatch):
    """lemur_home_dashboard.control with a list: every light gets its command at once."""
    monkeypatch.setattr(TW, "OFF_WAIT", 0.5)
    hass.data[DOMAIN].data["twins"] = {"light.dead": {"backup": "light.dead_matter"}}
    for e in ("light.dead", "light.dead_matter", "light.b"):
        hass.states.async_set(e, "on")
    t0, at = hass.loop.time(), {}

    @callback
    def _off(call):
        at.setdefault(call.data["entity_id"], hass.loop.time() - t0)

    hass.services.async_register("light", "turn_off", _off)
    await hass.services.async_call(DOMAIN, "control", {"entity_id": ["light.dead", "light.b"], "action": "turn_off"}, blocking=True)
    assert at["light.b"] < 0.3, at
    assert at["light.dead_matter"] >= 0.45          # the silent one still goes to its backup


async def test_tracker_device_is_removed_without_the_deprecated_lookup(hass, hass_ws_client, setup_lhd):
    """Cycle tracking turned off: the appliance's device goes; device_registry.async_get_device logs a warning on newer Home Assistant."""
    from homeassistant.helpers import device_registry as dr
    hass.states.async_set("sensor.p", "5", {"unit_of_measurement": "W"})
    ws = await hass_ws_client(hass)
    rec = {"name": "Bulaşık", "kind": "meas", "sensor": "sensor.p", "cycle": {"on": True, "kind": "dishwasher"}}
    await ws.send_json({"id": 1, "type": f"{DOMAIN}/set", "key": "estimates", "value": {"bul": rec, "cam": dict(rec, name="Çamaşır")}})
    assert (await ws.receive_json())["success"]
    await hass.async_block_till_done()
    reg = dr.async_get(hass)
    ids = lambda: {i for d in dr.async_entries_for_config_entry(reg, setup_lhd.entry_id) for i in d.identifiers}  # noqa: E731
    assert ids() == {(DOMAIN, "cycle_bul"), (DOMAIN, "cycle_cam")}
    with mock.patch.object(type(reg), "async_get_device", side_effect=AssertionError("deprecated")):
        await ws.send_json({"id": 2, "type": f"{DOMAIN}/set", "key": "estimates", "value": {"cam": dict(rec, name="Çamaşır")}})
        assert (await ws.receive_json())["success"]
        await hass.async_block_till_done()
    assert ids() == {(DOMAIN, "cycle_cam")}
