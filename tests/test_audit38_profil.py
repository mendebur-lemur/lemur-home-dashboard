"""0.38 denetimi: yeni profile verilmeyen kimlikler sunucuda da geri çevrilir, önceden kayıtlı olanlar çalışmaya devam eder."""
import pytest

from tests.test_backup_restore import DOMAIN, _Ids, _call, _get, _ws


@pytest.mark.parametrize("pid", ["__proto__", "constructor", "prototype", "-", "_", "-_-"])
async def test_new_reserved_profile_id_is_refused(hass, hass_ws_client, setup_lhd, pid):
    ws, ids = await _ws(hass, hass_ws_client), _Ids()
    r = await _call(ws, ids, type=f"{DOMAIN}/set", key="profiles", value={"a": {"name": "A"}, pid: {"name": "X"}})
    assert r["error"]["code"] == "invalid" and r["error"]["message"].startswith("profiles: "), r
    data = await _get(ws, ids)
    assert data["profiles"] == {} and data["revs"].get("profiles", 0) == 0
    ok = {"a-b": {"name": "A"}, "constructor-2": {"name": "B"}, "proto_": {"name": "C"}}
    assert (await _call(ws, ids, type=f"{DOMAIN}/set", key="profiles", value=ok))["success"]


@pytest.fixture
def stored(hass_storage):
    hass_storage[DOMAIN] = {"version": 1, "minor_version": 1, "key": DOMAIN, "data": {
        "profiles": {"constructor": {"name": "Constructor", "tabs": []}, "-": {"name": "Çizgi"}}}}


@pytest.mark.usefixtures("stored", "setup_lhd")
async def test_stored_reserved_profile_id_keeps_working(hass, hass_ws_client):
    ws, ids = await _ws(hass, hass_ws_client), _Ids()
    old = (await _get(ws, ids))["profiles"]
    assert set(old) == {"constructor", "-"}
    edited = {**old, "constructor": {"name": "Yeni ad", "tabs": []}}
    for value in (edited, {}, old):   # değiştir, sil, silmeyi geri al
        r = await _call(ws, ids, type=f"{DOMAIN}/set", key="profiles", value=value)
        assert r["success"], r
        assert (await _get(ws, ids))["profiles"] == value
    r = await _call(ws, ids, type=f"{DOMAIN}/set", key="profiles", value={**old, "prototype": {"name": "P"}})
    assert r["error"]["code"] == "invalid", r


async def test_backup_with_reserved_profile_id_is_restored(hass, hass_ws_client, setup_lhd):
    """0.37.0b1'de "Constructor" adlı profil oluşturulabiliyordu: yedeği yeni kurulumda da açılır ve düzenlenir."""
    ws, ids = await _ws(hass, hass_ws_client), _Ids()
    profiles = {"constructor": {"name": "Constructor"}}
    r = await _call(ws, ids, type=f"{DOMAIN}/restore", data={"tabs": [], "profiles": profiles})
    assert r["success"], r
    r = await _call(ws, ids, type=f"{DOMAIN}/set", key="profiles", value={"constructor": {"name": "Yeni"}})
    assert r["success"], r
