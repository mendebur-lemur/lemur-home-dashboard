"""v0.38 audit: the plug's history from the recorder, read and converted off the event loop."""
import threading
import time
from unittest.mock import patch

import pytest
from homeassistant.core import HomeAssistant

from custom_components.lemur_home_dashboard import cycle_ha as CYH
from custom_components.lemur_home_dashboard import estimates as EST
from custom_components.lemur_home_dashboard import learn as LRN


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(recorder_mock, enable_custom_integrations):
    yield


async def _insert(hass, rows):
    from homeassistant.components.recorder import get_instance
    from homeassistant.components.recorder.db_schema import States, StatesMeta
    from homeassistant.components.recorder.util import session_scope

    def ins():
        with session_scope(hass=hass) as s:
            m = StatesMeta(entity_id="sensor.p")
            s.add(m)
            s.flush()
            s.bulk_insert_mappings(States, [dict(metadata_id=m.metadata_id, state=w, last_updated_ts=t, last_changed_ts=None) for t, w in rows])
    await get_instance(hass).async_add_executor_job(ins)


async def test_history_by_day_is_complete(hass: HomeAssistant):
    """Every reading once and in order, also the ones exactly on the border between two days."""
    now = time.time()
    with patch.object(CYH.dt_util, "utcnow", return_value=CYH.dt_util.utc_from_timestamp(now)):
        rows = [(now - 3.5 * 86400 + 60 + i * 1800.0, "unavailable" if i % 50 == 7 else str(i / 10)) for i in range(160)]
        rows += [(now - k * 86400, f"{k}000") for k in (1, 2, 3)]
        rows.sort()
        await _insert(hass, rows)
        hass.states.async_set("sensor.p", "1", {"unit_of_measurement": "kW"})
        got = await CYH.history(hass, "sensor.p", 5)
        want = [(t, None if w == "unavailable" else float(w) * 1000) for t, w in rows]
        got = [x for x in got if x[0] < now]   # (without the reading set just above)
        assert [w for _t, w in got] == [w for _t, w in want]
        assert all(abs(a[0] - b[0]) < 1e-5 for a, b in zip(got, want))
        # a window that starts inside: the reading before it stands at its start
        part = await CYH.history(hass, "sensor.p", 1.25)
        n = sum(1 for t, _w in rows if t > now - 1.25 * 86400)
        assert n <= len(part) <= n + 1
    assert await CYH.history(hass, "sensor.yok", 5) == []


async def test_long_average_is_converted_in_the_executor(hass: HomeAssistant):
    now = time.time()
    await _insert(hass, [(now - 7200 + i * 60, "30") for i in range(100)])
    seen = []
    orig = EST.watts_of
    with patch.object(LRN.EST, "watts_of", side_effect=lambda s: (seen.append(threading.get_ident()), orig(s))[1]):
        r = await LRN.average_since(hass, "sensor.p", now - 7200)
    assert r["avg"] == 30 and 1.9 <= r["hours"] <= 2.1
    assert seen and threading.get_ident() not in seen
