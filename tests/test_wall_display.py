"""Wall displays: a dashboard profile with a `wall` setting (src/duvar.js)."""

from custom_components.lemur_home_dashboard import _clean_profiles
from custom_components.lemur_home_dashboard.safety import clean_wall


def test_wall_setting_is_kept_and_cleaned():
    good = {"per": 6, "live": "off", "sleep": False, "shape": "wide"}
    tabs = [{"id": "duvar", "name": "Hall", "sections": [{"id": "duvar", "type": "lights", "entities": ["light.a", {"entity": "light.b", "name": "B"}]}]}]
    out = _clean_profiles({"hall": {"name": "Hall", "wall": good, "tabs": tabs, "settings": {"kiosk": {"hide_header": "touch"}}}})
    assert out["hall"]["wall"] == good
    assert out["hall"]["tabs"][0]["sections"][0]["entities"] == ["light.a", {"entity": "light.b", "name": "B"}]
    assert out["hall"]["settings"] == {"kiosk": {"hide_header": "touch"}}


def test_bad_wall_values_fall_back():
    want = {"per": 4, "live": "all", "sleep": True, "shape": "sq"}
    assert clean_wall({}) == want
    assert clean_wall({"per": True, "live": 3, "sleep": "no", "shape": ["sq"], "x": 1}) == want
    assert "wall" not in _clean_profiles({"t": {"name": "T", "wall": "yes"}})["t"]
