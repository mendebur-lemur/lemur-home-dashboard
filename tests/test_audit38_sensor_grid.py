"""Audit 0.38: the grid source the dashboard writes into Home Assistant's Energy settings. Home Assistant 2026.3 replaced
the flow_from / flow_to lists with one meter per source; the old form is neither shown nor accepted there."""
import pytest

from custom_components.lemur_home_dashboard import estimates as EST


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(recorder_mock, enable_custom_integrations):
    """The energy integration needs the recorder: it must start before hass (overrides conftest)."""
    yield


MINE = {"energy": {"meter": {"energy": "sensor.m", "out": "sensor.m_out"}}}
USER = {"type": "grid", "stat_energy_from": "sensor.kendi", "stat_energy_to": None, "stat_cost": None, "entity_energy_price": None, "number_energy_price": 2.5}


def _grids(prefs, settings, owned=None):
    out = EST.build_prefs(prefs, {}, [], settings, None, owned, True)["energy_sources"]
    assert not any({"flow_from", "flow_to", "cost_adjustment_day"} & set(x) for x in out)   # HA refuses these since 2026.3
    return out


def test_grid_source_of_new_home_assistant():
    one = _grids({"energy_sources": []}, MINE)
    assert [(x["type"], x["stat_energy_from"], x["stat_energy_to"]) for x in one] == [("grid", "sensor.m", "sensor.m_out")]
    assert _grids({"energy_sources": one}, MINE, "sensor.m") == one                          # nothing to write again
    assert EST.meter_written({"energy_sources": one}, MINE) == "sensor.m"
    assert _grids({"energy_sources": one}, {}, "sensor.m") == []                             # taken out with the meter
    assert _grids({"energy_sources": [USER]}, MINE) == [USER]                                # the user's own is not touched
    # what an older version wrote is put right; the user's own source stays theirs
    old = EST.build_prefs({"energy_sources": []}, {}, [], MINE)
    assert _grids(old, MINE, "sensor.m") == one
    mixed = EST.build_prefs({"energy_sources": [dict(USER)]}, {}, [], MINE)
    assert EST.grid_mixed(mixed) and _grids(mixed, MINE) == [USER]


@pytest.mark.parametrize("minor,key", [(2, "flow_from"), (5, "stat_energy_from")])
async def test_sync_writes_the_grid_this_home_assistant_reads(hass, setup_lhd, monkeypatch, minor, key):
    from homeassistant.components.energy import data as ED
    from homeassistant.setup import async_setup_component
    assert await async_setup_component(hass, "energy", {})
    monkeypatch.setattr(ED, "STORAGE_MINOR_VERSION", minor)
    d = hass.data["lemur_home_dashboard"]
    d.data["settings"] = MINE
    assert await d.async_sync_prefs()
    grid = (await ED.async_get_manager(hass)).data["energy_sources"]
    assert len(grid) == 1 and key in grid[0] and d.data["energy_grid_src"] == "sensor.m"
    d.data["settings"] = {}
    assert await d.async_sync_prefs()
    assert (await ED.async_get_manager(hass)).data["energy_sources"] == [] and d.data["energy_grid_src"] == ""
