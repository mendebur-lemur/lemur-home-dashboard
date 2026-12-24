"""Audit 0.38 (review of the merged fixes): the grid source written for Home Assistant 2026.3-2026.11. There every grid
source must have cost_adjustment_day; without it Home Assistant refuses to save its own Energy settings page."""
import pytest

from custom_components.lemur_home_dashboard import estimates as EST


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(recorder_mock, enable_custom_integrations):
    """The energy integration needs the recorder: it must start before hass (overrides conftest)."""
    yield


MINE = {"energy": {"meter": {"energy": "sensor.m", "out": "sensor.m_out"}}}
USER = {"type": "grid", "stat_energy_from": "sensor.kendi", "stat_energy_to": None, "stat_cost": None, "entity_energy_price": None, "number_energy_price": 2.5, "cost_adjustment_day": 3.0}


def _grids(prefs, day):
    return EST.build_prefs(prefs, {}, [], MINE, None, None, True, day)["energy_sources"]


def test_cost_adjustment_day_where_home_assistant_needs_it():
    old = EST.build_prefs({"energy_sources": []}, {}, [], MINE)                      # written by an older version
    mixed = EST.build_prefs({"energy_sources": [dict(USER)]}, {}, [], MINE)          # ... into the user's own source
    for prefs in ({"energy_sources": []}, old):
        one = _grids(prefs, True)
        assert [x["cost_adjustment_day"] for x in one] == [0.0]
        assert _grids({"energy_sources": one}, True) == one                             # nothing to write again
        assert "cost_adjustment_day" not in _grids(prefs, False)[0]
    assert _grids(mixed, True) == [USER]                                                # the user's own day stays
    assert _grids({"energy_sources": [USER]}, True) == [USER]


@pytest.mark.parametrize("minor,want", [(3, True), (5, False)])
async def test_sync_follows_the_home_assistant_version(hass, setup_lhd, monkeypatch, minor, want):
    from homeassistant.components.energy import data as ED
    from homeassistant.setup import async_setup_component
    assert await async_setup_component(hass, "energy", {})
    monkeypatch.setattr(ED, "STORAGE_MINOR_VERSION", minor)
    d = hass.data["lemur_home_dashboard"]
    d.data["settings"] = MINE
    assert await d.async_sync_prefs()
    grid = (await ED.async_get_manager(hass)).data["energy_sources"]
    assert len(grid) == 1 and ("cost_adjustment_day" in grid[0]) is want
