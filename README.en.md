<div align="center">

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/hero.webp" alt="Lemur Home Dashboard" width="100%">

<br>

<a href="https://github.com/mendebur-lemur/lemur-home-dashboard/releases/latest"><img src="https://img.shields.io/github/v/release/mendebur-lemur/lemur-home-dashboard?style=flat-square&label=release&color=F2A93B&labelColor=1b2029" height="22"></a> <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-home-dashboard&category=integration"><img src="https://img.shields.io/badge/HACS-Marketplace-41BDF5?style=flat-square&labelColor=1b2029" height="22"></a> <img src="https://img.shields.io/badge/Home%20Assistant-2024.8%2B-18BCF2?style=flat-square&labelColor=1b2029" height="22"> <a href="https://github.com/mendebur-lemur/lemur-home-dashboard/stargazers"><img src="https://img.shields.io/github/stars/mendebur-lemur/lemur-home-dashboard?style=flat-square&label=stars&color=8A5CF6&labelColor=1b2029" height="22"></a>

<b><a href="README.md">Türkçe</a></b> · English

<b><a href="#installation">Installation</a> · <a href="#live-tiles">Live tiles</a> · <a href="#control-cards">Control cards</a> · <a href="#energy">Energy</a> · <a href="#dashboard-profiles">Profiles</a> · <a href="#phone">Phone</a> · <a href="docs/GUIDE.md">Illustrated guide</a></b>

</div>

<br>

Add the integration and the dashboard builds itself from the devices in your home: rooms, lights, scenes, climate, covers, media, cameras and energy. Designed for wall tablets, with its own layout on phones.

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/demo.webp" alt="The dashboard in use" width="100%">

<table>
<tr>
<td width="25%" valign="top"><b>Builds itself</b><br>No code. Rooms come from your Home Assistant areas.</td>
<td width="25%" valign="top"><b>Needs no add-ons</b><br>Cards, icons and drawings are bundled. No other card or theme needed.</td>
<td width="25%" valign="top"><b>Edited in a panel</b><br>With a live preview. Changes reach every screen at once.</td>
<td width="25%" valign="top"><b>Works on old tablets</b><br>iOS 12 and later. Drawings get lighter by themselves on weak screens.</td>
</tr>
</table>

<div align="center">

**Install in three steps**

<a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-home-dashboard&category=integration"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open in Marketplace or HACS"></a> &nbsp; <a href="https://my.home-assistant.io/redirect/config_flow_start/?domain=lemur_home_dashboard"><img src="https://my.home-assistant.io/badges/config_flow_start.svg" alt="Add the integration"></a>

<b>1.</b> Download with the first button and restart Home Assistant<br><b>2.</b> Add the integration with the second<br><b>3.</b> Reload the page; the dashboard is in the sidebar

Step by step in <a href="#installation">Installation</a>.

</div>

## Live tiles

A device that is off sits on its tile as a plain drawing. When it turns on it comes alive and its light falls in its own colour. There are more than 230 drawings for lights, appliances, kitchen, climate, media, garden and security.

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/live-tiles.webp" alt="Live tiles: appliances, kitchen, climate, media, garden and security" width="100%">

You choose the look (**Choose a style → Tile drawing**). The default is **Plain**:

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/styles.webp" alt="Plain, Coming alive and Full tile" width="100%">

- **Plain:** an icon without motion.
- **Live icon:** the icon moves while the device runs.
- **Scene on large tiles / Scene on every tile:** the tile becomes a small scene lit by the device. **Coming alive** shows only the device while it is off, **Full tile** shows the whole room.

The right drawing is found from the icon, the name or the model (such as Philips Hue or Govee); you can change it in the item settings. It can also be set for one section or one tile.

## Control cards

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/cards.webp" alt="Live control cards: climate, vacuum, appliance tracking, values and media" width="100%">

Air conditioners, radiators, boilers, vacuums, media, appliance tracking and values share one size, with a drawing of the device on the left. The colour of a value card tells what it means: **Comfortable** is green, **Ventilate** yellow, **Low** red. When the washer or dishwasher is done the card turns green; press ✓ once you have emptied it.

The cards come in a **Live**, **Halo** and **Plain** look (**Choose a style → Climate, vacuum and value cards**).

## Scenario and room buttons

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/buttons.webp" alt="Scenario buttons coming alive" width="100%">

- **Scenario buttons:** come alive when pressed, or the last scenario stays alive until another one runs.
- **Room buttons:** the selected room, or the rooms with a light on, come alive. A light you never turn off (such as a TV sync box) can be left out.

## Covers

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/covers.webp" alt="Cover drawings: roller, zebra, venetian, pleated, roman, vertical, panel, shutter" width="100%">

Roller, zebra, venetian, pleated, roman, vertical and panel blinds, shutters, awnings and curtains, all drawn at their real position. Hold a tile for the [cover window](#cover-window) and drag the cover with your finger.

## Energy

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/energy.webp" alt="Live energy cards" width="100%">

Home power now, categories, top consumers, daily usage and the last 24 hours come in a ready tab. With solar and a battery the energy flow is drawn too. No other add-on needed.

- Devices that measure power are added with one tap; the others can be estimated or taught.
- Tiered and time-of-use prices, a yearly limit and your bills are counted.
- A **Standard** and a **Live** look (**Settings → Appearance**). With Live, the drawing of a device lights up while it draws power.

## Dashboard profiles

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/profiles.webp" alt="Living room wall, phone and bedside tablet" width="100%">

Separate dashboards for different screens. Each profile has its own tabs and look; energy, pets and season stay shared. Create one with **⋯ → New profile…** in the admin panel, press **Create a dashboard for this profile**, then open the new dashboard on that screen.

## Phone

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/phones.webp" alt="Phone: categories at the bottom, live tiles, the light window from the bottom" width="100%">

No separate dashboard needed; the same one switches to its own layout on a phone. Categories or rooms at the bottom, a room strip on top. Order, visibility and look can be set for the phone alone; the tablet stays the same.

## Light and cover windows

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/windows.webp" alt="The light window and the cover window" width="100%">

Hold a tile. For a light: brightness, white tones, a colour wheel, effects and segments. For a cover: its real position and the slat angle. You can switch to Home Assistant’s own dialog.

## Choose a style

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/settings.png" alt="The Choose a style window" width="100%">

All look settings in one window: tile drawing, buttons, cards, background and phone. Your own dashboard changes live on the left and your tabs are left alone. Press **Apply** if you like it, undo if you don’t.

## And also

<table>
<tr>
<td width="50%" valign="top">

- **Auto setup:** pick rooms and devices, get a dashboard
- **Light bars:** swipe to change brightness
- **Instant response:** tiles don’t wait for the device
- **Cameras:** a picture on the tile, live view on tap
- **Seasonal climate:** AC in summer, radiators in winter
- **Pets:** feeding tracker and reminders

</td>
<td width="50%" valign="top">

- **1751 colourful icons** with search
- **Any card:** Halo, Home Assistant or custom cards
- **Backup control and wall switches:** if a lamp doesn’t answer
- **Conditions and templates:** show, hide, colour, confirm
- **Light effects** with [Light Effect Card](https://github.com/mendebur-lemur/lemur-light-effect-card)
- **English and Turkish**

</td>
</tr>
</table>

## Installation

Requirements: Home Assistant 2024.8 or newer. On Home Assistant 2026.11 and later, community add-ons are installed from **Settings → Marketplace**, nothing extra to install; on older versions you need [HACS](https://hacs.xyz/docs/use/). No other cards, themes or add-ons.

### 1. Download

Lemur Home Dashboard is in the community catalog; no custom repository needed. The easiest way is this button. It asks for your Home Assistant address once, then opens the dashboard directly (in Marketplace on 2026.11 and later, in HACS on older versions):

[![Open in Marketplace / HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-home-dashboard&category=integration)

1. Press **Download**, then **Download** again in the version window.
2. **Settings → System → ⏻ at the top right → Restart Home Assistant**. A "Restart required" notice also shows up in Settings; you can restart from there too.

<details>
<summary>If the button doesn't work: search by hand</summary>

1. **Home Assistant 2026.11 and later:** **Settings → Marketplace**. On older versions, **HACS** in the sidebar.
2. Type **Lemur Home Dashboard** into the search box and click the result.
3. **Download** → **Download**, then restart Home Assistant.

If you added it earlier as a HACS custom repository, there is nothing to do; your install and updates keep working (it moves to Marketplace by itself when you update to 2026.11).

</details>

### 2. Add the integration

[![Add the integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=lemur_home_dashboard)

Without the button: **Settings → Devices & services → Add integration** → type "Lemur" → **Lemur Home Dashboard** → **Submit**. **Create the dashboard** is on by default; change the dashboard name if you like. A **Lemur Home Dashboard** admin page is added to the sidebar (visible to administrators only).

Reload the page once: the dashboard is created for you and shows up in the sidebar. Then skip step 3.

### 3. Create the dashboard

If you turned **Create the dashboard** off in step 2, or want a second dashboard, create it yourself:

1. **Settings → Dashboards → Add dashboard → New dashboard from scratch**, give it a name (for example "Tablet") and press **Create**.
2. Open the new dashboard and press **✏️ (Edit)** at the top right.
3. **⋮** menu at the top right → **Raw configuration editor**. Delete the contents, paste this and press **Save**:

```yaml
strategy:
  type: custom:lemur-home-dashboard
```

4. Close the editor. The dashboard builds itself from your areas: a **Home** tab (lights, scenes and controls for the whole house) and one tab per room.

If you choose **"Take control"** in Home Assistant's own editor on this dashboard, it becomes a fixed dashboard and disconnects from Lemur Home Dashboard. Always edit from Lemur Home Dashboard in the sidebar.

For kiosk use on a tablet, **Hide top bar** and **Hide sidebar** in the [Settings](#settings) turn off Home Assistant's header and sidebar on this dashboard only.

### 4. Edit in the admin panel

You can use it without touching anything. To change things, open **Lemur Home Dashboard** in the sidebar. The automatic layout is saved on your first change, and from then on everything is edited here:

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/admin-panel.webp" alt="Admin panel" width="100%">

## Details

Tap a title to open it. For a walkthrough with pictures see the [guide](docs/GUIDE.md); the same guide is in the admin panel under **⋯ → Guide**.

<details>
<summary><b>All features</b></summary>

- **A dashboard that sets itself up.** Adding the integration also creates the dashboard; you write no configuration. Rooms come from your Home Assistant areas; lights, scenes, air conditioners, radiators, vacuums and media players are found in those areas.
- **No other add-ons needed.** One install from Marketplace (or HACS); no mushroom, card-mod, bubble-card or any other card or theme. The Lemur Halo cards (climate, vacuum, sensor, weather, energy, security, room, light) are bundled.
- **Everything from the admin panel.** In the **Lemur Home Dashboard** page in the sidebar you edit tabs, sections, column widths and where each device goes; a live preview shows the result, and changes reach every tablet in the house at once. Every step can be undone. **Simple** mode shows only the basics, **Advanced** mode adds sizes, colours, conditions and cards; complex settings have a **?** help next to them.
- **Live tiles.** A device that is off sits on its tile as a plain drawing; when it turns on the drawing comes alive, its light falls in its own colour and the surroundings appear. There are over 230 drawings for lights, appliances, kitchen, climate, media, garden and security. Details [below](#live-tiles).
- **Icon picker.** Choose tab, light and button icons from a list: suggestions that fit first, all Home Assistant icons when you search.
- **Its own icon set.** Every icon on the dashboard is drawn from 1751 built-in colourful icons; an `mdi:` name that isn't in the set is drawn with Home Assistant's flat icon. In the default **Automatic** style, devices that are off are grey and devices that are on are colourful; you can also make them all colourful or all grey.
- **Slider light bars.** A lights section can show horizontal bars instead of square tiles: tap to toggle, swipe sideways to change brightness, and the bar fills to the brightness in the light's colour. Bars on phones only, tiles on tablets, is an option too.
- **Light window.** Hold a light tile to open a light window with a big brightness slider, white tones, a colour wheel, preset colours, effects and (if the light has them) segments. You can switch to Home Assistant's own dialog in the settings.
- **Instant response.** Tap a light, switch or fan and the tile changes without waiting for the device; turning a light on shows its last colour. If the device reports something else, the real state is shown.
- **Feeding card.** A feeding reminder for a cat, dog, fish...: green on time, red when late; tap "Fed", get a phone notification when late, optionally run an automatic feeder.
- **Cover window.** Hold a cover tile for a window drawing that shows the cover at its real position, with Open, Stop and Close below. Six designs (center opening and one-side curtains, shutter, roller shade, venetian and vertical blinds); drag the drawing to fine-tune the position, and the slat angle on blinds.
- **Energy tracking, no other add-on.** A ready Energy tab: home power now, categories, top consumers now, daily usage, the last 24 hours; with solar, the energy flow and the battery. Devices that measure power are added with one tap; the others get a virtual measurement (a light by brightness, a TV by state, a fridge from the label's yearly kWh). Tiered prices, a yearly limit and bills for the real unit price. No notifications: tips like "AC on for 3 hours" quietly rotate under the Halo. Definitions from another add-on are imported in one go; smart devices that don't measure are taught once with a plug, and light measurements are shared in a common pool.
- **Cameras.** Cameras show as snapshot tiles that refresh every few seconds; tap one for the live view. A tile says so when the camera is off or gives no picture.
- **Card picker.** Pick Halo cards, Home Assistant cards and installed custom cards from a list; they are added with the card's own visual editor and a live preview.
- **Backup control and wall switches (Advanced).** A lamp that shows up in two integrations (e.g. Govee LAN and Matter) gets a backup: the command goes the fast way, and if the lamp does not answer it is sent again through the backup. A wall relay that only gives a signal is bound to a lamp; the switch keeps working even when the internet or Wi-Fi comes and goes.
- **Second line and templates.** State, last changed or an attribute under a tile; Home Assistant templates in the name and second line. A button can ask before running.
- **Fits any screen.** The dashboard scales with the screen; it keeps the same proportions on 16:10, 4:3 and wide screens and runs smoothly on old tablets (iOS 12). Phones, phones held sideways and tablets held upright get their own layout.
- **Auto setup.** Opens from the … menu in the admin panel. On the left a live preview of a well-equipped made-up home: even with just a few devices at home you see where the dashboard can go. On the right large options: which rooms become tabs, which devices go in, a separate look for tablets and phones, background and light effects. The preview changes with every choice; Apply builds the dashboard from your own home, and undo takes it back.
- **Choose a style.** In the top bar, next to Settings (the card in Settings takes you there too). All look settings live here: tile drawing, scenario and room buttons, energy cards, background (Dark, Black, Colour, Image, effect colours), light and climate look, phone layout, the Effects button. The same window as auto setup, without touching your tabs. You can open the light window in the preview too. The preview shows your own dashboard or the example home; Apply if you like it.
- **Its own phone layout.** Room buttons scroll sideways, sections stack, buttons are thumb-sized. Optionally the rooms or categories (Lights, Climate, Scenes) move to the bottom of the screen, lights go one per row and the light window slides up from the bottom.
- **Seasonal climate.** Air conditioners in summer, radiators in winter; automatic or by hand.
- **Light effects (optional).** If [Lemur Light Effect Card](https://github.com/mendebur-lemur/lemur-light-effect-card) is installed, an Effects button appears in the top bar and the playing effect shows on the tiles.
- Turkish and English interface.

</details>

<details>
<summary><b>The dashboard: sections and taps</b></summary>

Room buttons and a clock at the top, columns below. Each column holds one or more sections:

| Section | What it shows | On tap |
|---|---|---|
| **Lights** | Light, plug, cover and fan tiles, or slider bars | Toggle (instantly); swipe a bar sideways: brightness (cover position, fan speed); hold: [light window](#light-window) |
| **Scenes** | Script, scene and automation buttons, each with its own colour and icon | Runs it |
| **Climate** | Air conditioner and radiator cards; air conditioners in summer, radiators in winter | On/off, temperature |
| **Vacuum** | Robot vacuum card | Start, stop, send to dock |
| **Media** | TVs and speakers | Device dialog |
| **Cameras** | Camera snapshots, refreshed every few seconds (5 s to 1 min in the item settings). "Camera offline" when the camera is off, "No picture" when it is on but gives no picture | Live view window |
| **Values** | Sensors, binary sensors, timers, counters, selects: icon, value + unit and name; a running timer counts down | Device dialog (configurable) |
| **Cards** | Any card added from the card picker or as YAML: Halo cards, Home Assistant cards, installed custom cards | The card itself |
| **Pet** | Feeding card: time left until the next feeding (arc and text), a colour for the status | "Fed"; hold: last and next feeding, history |

Lights that are on get a frame in their own colour; unavailable devices are dimmed. A tap does not wait for the device; each light's last colour is remembered in the browser, and if there is no reply within 5 seconds the tile goes back. The automatic layout skips light group members, segments, hidden and config entities, and scripts that need input.

</details>

<details>
<summary><b>Admin panel, Settings and Choose a style</b></summary>

**Simple / Advanced:** The switch in the top bar. Simple mode (the default) shows only the basics: tabs, sections, adding devices, name, icon, look and what a tap does. Advanced mode also opens sizes, colours, conditional visibility, custom actions, cards and section layout. Switching never deletes settings; those hidden in simple mode keep working. The **?** next to complex settings explains what they do and how to set them up, with an example.

**Lemur Home Dashboard** in the sidebar (administrators only). Tabs at the top, a live preview on the left, the selected tab's sections on the right.

- **Tabs:** Choose a name, icon and area (room). **Refill from area** places that room's devices again on a tab with an area. **+ Tab** opens an empty tab or a tab for a room, already filled.
- **Columns:** 1 to 6 columns. Drag the lines in the preview to set widths; **Tablet layout** and **Equal** are presets. Each column can be split into 1-3 sub-columns.
- **Energy values in any section:** Add device → the Energy filter lists home power now, today's use, today's and this month's cost, this month's kWh, the period end estimate, the year total and the unmeasured share, plus power now and today's use for every room. Add them as a light tile, scene button, row or Halo; no separate energy tab needed. The values at the top of a section's **Energy card** menu are added in the look that fits (Halo next to climate cards, a button next to scenes).
- **Free grid:** Layout → Free grid in the tab settings. Move a box by its ⠿ handle, resize it from its lower right corner; the others make room. Fit the screen (no gaps, no scrolling) or Scrollable. 6 columns on a large portrait screen, one under another on a phone.
- **Free sections:** Each section is a box and anything can go into it: lights, plugs, covers, scene buttons, climate and vacuum cards, media players and cameras can share one box; each item shows in its own way. The types in **Add section** (Empty section, Lights, Scenes, Climate, Vacuum, Media, Cameras) are only a starting title. Drag sections by their handle in the preview to move them between columns; drag items themselves to reorder them or move them to another section.
- **Lights section look:** **Tiles** (square tiles), **Sliders** (horizontal bars: tap to toggle, swipe sideways for brightness) or **Auto on phone** (tiles on a tablet, bars on a phone). Tiles and bars per row are set separately.
- **Add:** The picker lists every kind of device; the filter at the top (All, Lights and switches, Scenes, Values, Climate, Vacuum, Media, Cameras) narrows it, and several devices can be added at once. Scripts, scenes and automations become coloured buttons. A light tile's name and icon can be changed; scene buttons get a colour and icon. For a climate card you choose temperature and humidity sensors, an outdoor temperature sensor, a second device controlled together and the type (air conditioner/radiator).
- **Icon picker:** The button next to icon fields. The **Icons** tab has the dashboard's 1751 icons; icons that fit (for a room, a light or a scene) are suggested first, and the search box understands Turkish words too. Icons marked ★ are dashboard-only drawings. With Light Effect Card installed, its 356 colourful effect icons can be chosen too, in the **Light Effect Card** tab. You can also type an `mdi:...` name directly; if it is not in the set, Home Assistant's flat icon is drawn.
- **Item settings (⚙):** The cog next to each item. Name, icon, icons for on and off (e.g. a connectivity sensor), what happens **On tap** and **On hold** (more info, toggle, call a service, open a card in a window, nothing or YAML), what a scene button does, and **Only show when**: the item shows only while the chosen entity is in a given state; otherwise it is not drawn at all and leaves no gap (it shows faded in the preview).
- **Size and layout:** In item ⚙, a tile's size (1×1, 2×1, 1×2, 2×2, full row) and icon and text size (small / medium / large). In the section editor, **Fill** (fit content, or fill the box: buttons and tiles share the box height evenly) and **Alignment** (top, middle, spread evenly). If content doesn't fit, the box grows; a column taller than the screen scrolls by itself, so nothing is cut off.
- **Look and colour:** Item ⚙ → **Look**: a scene/action button can be a Button, a Tile (in the same grid as the lights) or a Row; a value item a Tile, Button, Row or Halo (numeric values as a Halo sensor card); a light or switch a Tile, Button or Row. **Colours**: icon colour, colour when on, background tint; numeric values can be **coloured by value** (4 limits, 5 colours). Card items and the Halo look can get tap / hold actions too, which then run instead of the card's own tap.
- **Camera:** Pick a camera in Add device; in the item's ⚙ choose how often the picture refreshes (5 s, 10 s, 30 s, 1 min). The picture does not refresh while the tab is not on screen. Tap the tile for the live view in the dashboard's own window. A camera section's settings have **Picture refresh** for all its cameras and **Cameras per row** (Auto: as many as fit the box; 1, 2, 3, 4; at most 2 on phones).
- **Cameras tab:** **Cameras tab** in the **+ Tab** menu puts all cameras in one tab, in a single-column section. Check **Cameras** in Auto setup and the cameras get their own tab at the end (unchecked, cameras stay out of the automatic layout).
- **Feeding card:** Add a **Pet** to a section: name, kind (cat, dog, fish, bird, rabbit, hamster, guinea pig, chinchilla, hedgehog, turtle, lizard, snake, chicken, other), short or tall card, every N hours or at set times of day, a soon warning and grace time, a notification when late, and an optional automatic feeder. The card is green on time, yellow when due soon, orange when due, red and blinking when late; tap to record "Fed" (tap again within 10 s to undo), hold for recent feedings. Home Assistant gets a feeding sensor (ok, soon, due, late, never) and a "fed" button for every pet, plus the `lemur_home_dashboard.feed` service.
- **Spacing, height, colour:** In the section editor, **Spacing** (0-24 px between items; 12 by default when filling the box). For the Halo look and card items, **Height** (1, 1.5, 2 rows), and icon and text size for Halo. Colours offer the Halo colours in one tap; **Colour by state** maps an entity's state to a colour (works for text values too). A **Subtitle** item puts a small heading inside a section.
- **Second line, templates, confirmation:** Item ⚙ → **Second line** (state, last changed, attribute, text or template); the name and second line accept Home Assistant templates ({{ }} / {% %}). **Ask before running** asks first when the button is pressed.
- **Card picker:** The **Card** button lists Halo cards, Home Assistant cards and installed custom cards; the chosen card opens with its visual editor and a live preview, or as YAML.
- **Card (YAML):** Adds a Home Assistant card to the section; if it can't load, a short warning shows in its place. Give a button **Open a card in a window** and the card opens in the dashboard's own window, like the light window (tap outside, X or the back button closes it).
- **Backup control (Advanced):** Item ⚙ → **Backup control**: if the lamp shows up twice in Home Assistant (e.g. govee2mqtt and Matter), pick its second copy; candidates are found automatically (same name, same area). A tap sends the command through the item first. Whether the lamp is on is read from whichever copy changed last. If the lamp does not answer within a few seconds (neither the lamp itself nor its backup reports the wanted state), the same command goes through the backup and an orange dot stays in the tile's corner for 30 minutes. The same logic is available to automations as the `lemur_home_dashboard.control` service.
- **Wall switches (Settings → Advanced):** A relay (Sonoff, ESPHome...) that does not cut the lamp's power but only gives a signal is bound to a lamp. Pressing it by hand toggles the lamp (using backup control if set); brightness and kelvin can be given for turning on. Relay changes made by Home Assistant or an automation are ignored. If an enabled automation uses the same switch you get a warning; turn it off, otherwise each press runs twice.
- **Preview screens:** Tablet 16:10, Tablet 4:3, Wide 16:9, Phone and This screen. A warning shows in the preview when a section doesn't fit.
- **Undo:** Every change can be undone (button or Ctrl+Z). **Back to automatic layout** in the **⋯** menu resets everything.

![Icon picker](https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/icon-picker.png)

### Settings

**Settings** at the top right apply to every tablet in the house. The look settings (background, light and climate look, phone layout, the Effects button) are in **Choose a style**; the card in Settings takes you there.

- *Version and updates:* at the top; installed version, what's new and **Check for updates**. A new version is installed from here through HACS or Marketplace, then Home Assistant restarts.
- *Language:* automatic (Home Assistant's language), Turkish or English.
- *Season:* air conditioners in summer, radiators in winter in the climate section. Automatic: May-September is summer.
- *Icon style:* Automatic (default; devices that are off and rooms that are not selected are grey, the rest colourful), Colourful (all colourful), Flat (all grey) or Single colour (the drawings turn into one tone: devices that are off are grey, devices that are on are in the colour you pick; optionally a light that is on shows the lamp's own colour, and a scene button its own colour). The icon set is a separate file, downloaded once and kept by the browser.
- *Top bar:* Room button size (default 235 × 155) and **Align to a column**: the buttons end at the right edge of the chosen column and share the space evenly; they stay aligned on every screen size. With Light Effect Card installed, the Effects button can join the aligned area or stay next to the clock.
- *Brightness on the clock (optional, off by default):* swipe left or right across the clock area in the top bar to change the brightness of every light that is on in that tab's room together (on a tab without a room, the lights on the tab). Swipe all the way left to turn them off; when all are off, swiping turns the last ones you turned off here back on. Look: *Hidden* (only the clock shows; the bar appears while you swipe) or *Box* (like the room buttons); an optional bulb icon on the left; the brightness indicator shows only while swiping or always. Not shown on phones.
- *HA theme:* the Home Assistant theme used by dialogs (can be left empty).
- *Hide top bar / Hide sidebar:* Home Assistant's header and sidebar are hidden on this dashboard only. Each one has Don't hide, Phone and tablet (stays visible on a computer) or Everywhere. On a computer the hidden sidebar opens when the mouse reaches the left edge of the screen; on a phone or tablet, swipe right.
- *Canvas (Advanced):* design width and reference height; the dashboard scales to the screen with this ratio.
- *Holding a light:* Light window (default), HA dialog or (with Light Effect Card) the effect screen.
- *Lemur Light Effect Card:* whether it is installed (the Effects button is in Choose a style).
- *Report a problem:* opens a GitHub issue with the version and device details (no room, device or person names).
- *Backup:* tabs, sections, settings and pets in one file; restoring asks first.

#### Choose a style

In the top bar, next to Settings. A preview on the left (your own dashboard or the example home, tablet or phone), large options on the right; every choice shows in the preview right away, and **Apply** saves them all at once. Your tabs are not touched, and undo takes it back.

- *Tile drawing:* plain, live icon or scene; scenario buttons, room buttons and energy cards (see [Live tiles](#live-tiles)).
- *Tablet:* lights as **Tiles** or **Slider bars**; climate and vacuum cards **Halo** (the large cards with a ring), **Live** (same size, the device itself comes alive) or **Simple** (each device one row; tap the card to expand it: target − +, power, mode, fan, swing or stop, locate, suction).
- *Phone:* navigation (categories at the bottom, rooms at the bottom, rooms on top), lights (same as tablet, tiles, one per row) and whether the light window opens from the bottom or in the middle.
- *Background:* effect colours (Meditation by default; Aurora, Fire, Sunset, Ocean and 25 more), Dark, Black, any colour or your own image (an address like `/local/background.jpg`).
- *Light effects:* with Light Effect Card installed, the Effects button is turned on or off; without it, this explains what the card does and how to install it.
- The **Light window** button opens a light's window in the preview.

</details>

<details>
<summary><b>Light window</b></summary>

### Light window

Hold a light tile. At the top a big brightness slider (drag it) and a power button, below it tabs:

- **Colour:** white tone buttons from 2200 K to 6500 K, a colour wheel and preset colours. If the light only supports white, only the white tones are shown.
- **Effect:** the light's own effects. With Light Effect Card installed, the effect screen opens for the lamp's room.
- **Segment:** on strips and lamps with segments, pick single segments and colour them.

The window closes with the back button, Esc or ✕. You can switch to Home Assistant's own device dialog in the settings.

</details>

<details>
<summary><b>Cover window</b></summary>

### Cover window

Long press a cover tile. At the top you see the name and state (opening, closing, how far open), in the middle a window drawing that shows the cover at its real position, and below **Open**, **Stop**, **Close**. While the cover moves, pressing the same button again stops it. If the device supports a position, drag the drawing to fine-tune it.

There are six designs: center opening curtain, one-side curtain, shutter, roller shade, venetian blind and vertical blind. Pick one in the cover's ⚙ settings under **Cover window**; on Auto it follows the device type. One-side curtains and vertical blinds also let you choose which side they gather to (left, right, or both sides for vertical blinds). The settings show each design as a small window drawing. Venetian and vertical blinds get a second Open, Stop, Close row for the slat angle when the device supports it. If a separate motor turns the slats (a second cover entity in Home Assistant), pick it as the **Slat angle motor** in the ⚙ settings; the slat row then drives that motor, with 0-100% presets if it reports a position.

In the automatic layout, covers show in their room's tab after the lights.

</details>

<details>
<summary><b>Energy: devices, prices, bills, teaching</b></summary>

Home power now, categories, the devices drawing the most right now, daily usage, the last 24 hours and standby usage; with solar, the energy flow and the battery. **+ Tab → Energy tab** sets them all up in a ready tab; single cards can also be added to a section as an **Energy card**. If **Energy** is picked in Auto setup, an Energy tab is added at the end. No other add-on is needed.

Devices and categories come from the **Energy** page in the admin panel. If it has no devices yet, the cards use **Individual devices** in Home Assistant's **Energy** settings (entries not inside another one become categories, the ones inside become devices). Charts are read from Home Assistant's own history; the dashboard keeps no records of its own.

- **Home power now:** the Halo ring turns from green to red with usage. Below it a tips line, today's kWh, its cost and monthly usage at this rate.
- **Category tiles:** each category's power now, its share of the total and a small chart (24 hours or 7 days). Tap one for its devices. Devices without a category are in an **Uncategorized** tile.
- **Top consumers now:** devices sorted by power now (3-10 devices, can be limited to one category, idle ones can be hidden). A device left on for long gets an orange edge.
- **Daily usage** (7 or 30 days, kWh or money), **Last 24 hours** (category lines or total) and **Standby usage**.
- **Energy flow:** the power flowing between solar, grid, home and battery right now; below it today's production, the share used at home and what goes to the grid. **Battery:** charge, kWh, charging or discharging and time left.

**Energy page** (**Energy** in the admin panel's top bar):

![Energy page: devices and power by state](https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/guide/en/energy-settings.webp)

- **Devices:** devices in Home Assistant that measure power but are not on the dashboard are listed and come in with **Add** (their kWh sensor is found too; without one the dashboard counts kWh from the power). To add a device that does not measure, pick it from **Pick from the dashboard**: the name comes from the dashboard, the kind and category are chosen for you, and a light measured in the library gets its values with the measured table. Virtual measurement kinds: light (standby, lowest and highest W, by brightness; e.g. a 2-60 W light at 30% is 19.4 W), **by state** (a W value per state: a TV at 95 W playing, 70 W paused, 28 W idle; an AC cooling, heating, fan), on/off, fixed, yearly usage (the label's kWh/year; 250 kWh/year ≈ 28.5 W) or cycles (kWh/100 cycles, cycles per week). The integration sets up `sensor.lhd_<name>_power` and `sensor.lhd_<name>_energy` for each. Cards show them with "~".
- **Categories:** name, color and the devices in it. Each category gets `sensor.lhd_kat_<name>_power` and `_energy` (the sum of its devices).
- **Card looks:** Look in each energy card's settings, five each (ring, gauge, treemap, clock dial, wave, receipt and more). Cards simplify when the box is small. Also This month and tariff, Home meter and Tips cards. Category order with the arrows in the Categories list; the Uncategorized tile can be hidden.
- **Home meter:** a device measuring the whole home (like a Shelly Pro EM) is found by itself; **Use as home meter** fills in power, imported and exported kWh and voltage from the same device. The home shows the measured value, the untracked share needs no bills (meter − dashboard devices) and the year's total comes from the meter. The dashboard adds the meter to Home Assistant's Energy settings as the grid source itself and takes it out when removed.
- **Solar and battery:** two switches, **I have solar** and **I have a battery**; only what you turn on shows its settings. Solar: production power (and its kWh sensor if there is one). Battery: power, charge and capacity; charged, discharged and lost this period, and on a time-of-use tariff what the battery saved. The grid comes from the home meter, or is picked here without one. A battery without solar gets a flow card without the sun; when the grid is down and the home runs on the battery it says **No grid**. The flow card is added to the Energy tab with one tap.
- **Devices:** a list grouped by room or category, search, filters and a status on every device (Measured, Learned, Ready table, Estimated, Check). Editing opens on the right. **Add lights** adds the untracked lights in HA by room, together.
- **Home and room totals:** `sensor.lhd_ev_power`, `sensor.lhd_ev_energy` and `sensor.lhd_oda_<room>_power` / `_energy` for every room. Real Home Assistant sensors with history, usable in automations. They are never added to the Energy settings as devices.
- **Shared plug:** if one measuring plug feeds several devices (e.g. the computer, monitors and an LED strip on a desk), tick the other tracked devices under **Devices on this plug** in the plug's settings. Their power is taken off the plug and what is left gets a row of its own with its own name (`sensor.lhd_<name>_net_power` and `_net_energy`). The cards and Home Assistant's Energy page show the rest and the ticked devices instead of the plug's total, so nothing is counted twice.
- **Learn:** teach a smart device that does not measure power its real values with a plug that does, once; then move the plug to another device. For a light the shared pool is checked first; otherwise the dashboard measures standby, a short color probe, then every white tone (5 × 8 brightness steps) and color (12 hues × 2 saturations × 8 brightness steps). Each step waits until the plug's reading settles; depending on the plug it takes 20 minutes to 1.5 hours. It runs in the background: it can be paused, stops if the light is changed from elsewhere, and puts the light back as it was. Power is then read from the table for the light's current mode (white tone, color, brightness). The light's own effects are measured one by one too, with a brightness curve on a few of them (effects can be skipped). It applies to other lights of the same model with one tap. A plug runs one measurement at a time; two lights on the same bridge are not measured together, and several measurements on different plugs can run at once. For non-smart always-on devices like a fridge the dashboard keeps the plug's long-term average (a day, a week; it tells you when it has settled) and saves the device at that wattage; when adding a new device, "Save and learn" starts right away. For devices with states (TV, console, AC) the dashboard listens to the plug and the state together and fills in each state's average.
- **Shared pool:** light models measured by the project's author come as ready tables and can be used without measuring. To keep the measurements consistent, sending to the pool is closed for now; anyone can still measure their own light with **Learn**. LED strips are kept per meter and scaled to your length and adapter power. For lights not in the pool, an open measurement library is checked too.
- **Price and tariff:** price from the last bill (amount ÷ kWh, taxes included), one price, tiered (lower and upper price and a daily limit; the period's limit is the daily limit × days) or time of use (day 06-17, peak 17-22, night 22-06; how your use falls across the hours comes from Home Assistant's records). Three steps: the tariff, the price of 1 kWh, how the year is going; it works without bills (the year's total comes from Home Assistant's records, from the grid meter if there is one). Official tier and time-of-use prices fill in with one tap. The **yearly limit** is explained in plain words: this year's total (since 1 January), the year end at the current rate and, if the limit will be crossed, the date the last-resort price starts (the 1st of the third month after the month crossed). The limit is 3,000 kWh; 2026 usage counts against it too (EPDK, 30 October 2026). On the last-resort tariff, the figures use that price.
- **Bills:** period, kWh and amount. The dashboard adds up what it measured in that period; the difference becomes a grey **Not measured** category tile. This year's bills (or the total from 1 January to the last bill) start the yearly limit tracking.
- **Tips:** no notifications. A device left on for long (default above 300 W for 3 hours), night standby, a daily goal (optional), nearing the yearly limit and solar surplus rotate in one line under the Halo. Tap to open the device; hold to hide that tip on that screen. A small dot on the Energy tab button is optional (off by default).
- **Import:** virtual power devices and groups set up with another add-on are scanned; what will happen (categories, devices, their kinds, old and new total) is shown first, and on confirming they come in and the dashboard's sensors replace the old entries in the Energy settings. Nothing in that add-on changes; once the figures match it can be removed.
- **Data source and Look:** sync with the Energy settings (the dashboard manages its own device, category and solar entries and leaves the others alone), the home's total and standby power sensors, Halo color limits, live watts on light/plug tiles, marking estimated values and the not measured tile.

</details>

<details>
<summary><b>Phone layout</b></summary>

When the screen is narrower than 700 pixels, a phone is held sideways (less than 500 pixels high) or a tablet is held upright, the dashboard switches to its phone layout: room buttons become a strip that scrolls sideways, sections stack, scenes sit in two columns and the page scrolls. The number of tiles per row grows with the width (3 on a phone, 6 on an upright tablet). Set a lights section to **Auto on phone** and its lights become two columns of slider bars on a phone. No separate dashboard needed; the same dashboard opens in tablet layout on a tablet and phone layout on a phone.

The **Choose a style → Phone** options are independent of each other, so any combination can be chosen. Tablets are not affected:

- *Navigation:* **Categories at the bottom** (default), **Rooms at the bottom** (room buttons at the bottom of the screen, like an app; the tab name and clock on top) or **Rooms on top** (the old layout above). **Categories at the bottom** (Lights, Climate, Scenes, Cameras when there are cameras and, with Light Effect Card installed, Effects). A category page shows the sections of that kind from every tab on one page, under the tab names. Lights have a room strip on top; swipe left and right to move between rooms, and **All** shows every light in the home (a lamp on two tabs appears once).
- *Lights:* **As in the section**, always **Tiles** or **One per row** (each light a row: tap to toggle, swipe for brightness).
- *Light window from the bottom* (on by default): The window opened by holding a light slides up from the bottom; pull it down to close.
- *Phone-only layout:* In the admin panel, switch to **Editing: Phone** (the preview turns into a phone) and your changes apply to phones only; the tablet stays the same. On phones you can set the order, name, icon and visibility of room buttons; the order, visibility, look (tiles or one per row) and tiles per row of sections; and the order and visibility of lights and other items. **Make the phone match the tablet** (asks "Sure?" first) removes everything phone-only. The **Phone look** card sets navigation, light look, light window, icon style, climate cards and background for phones. Everything you change says "phone only" and **Back to tablet** undoes it. The tabs themselves, devices, their names and icons are shared with the tablet.

These options also show in the **Phone** preview of the admin panel.

</details>

<details>
<summary><b>Light effects (optional)</b></summary>

### Light effects (optional)

If [Lemur Light Effect Card](https://github.com/mendebur-lemur/lemur-light-effect-card) is installed too, the dashboard recognizes it on its own, and the admin panel tells you on first open:

- **Effects in the top bar:** Appears next to the room buttons on its own; tap it and the effect screen opens full screen for that tab's room. Can be turned off in Choose a style.
- **Effect screen button:** Can also be added to a scene section.
- **Effect buttons:** When adding a button to a scene section, the room's effects are listed in the **Light effects** group of the picker; the chosen effect starts with one tap. A **Stop effect** button can be added too.
- **The playing effect shows:** While an effect plays in a room, that room's light tiles glow in the effect's colours and the effect's button lights up.
- **From the light window to the effect screen:** The Effect tab in the light window opens the effect screen for the lamp's room. In the settings you can make holding a light open the effect screen directly.

If it isn't installed, these buttons don't show on the dashboard and nothing else changes.

</details>

## Updating

The easiest way is the admin panel: **Settings → Version and updates → Check for updates**. If there is a new version, **Update** downloads it and **Restart** restarts Home Assistant.

Or from Home Assistant:

1. **Update** from the update notice in **Settings**. Or in Marketplace (HACS on older versions): **Lemur Home Dashboard → ⋮ → Update information**, then **Download**.
2. Restart Home Assistant.

After an update, if the dashboard or the admin panel is open, a "A new version is installed, reload the page to use it" notice shows at the top; press **Reload** to open the new version. The page never reloads by itself. Your tabs, sections and settings are kept across updates.

## Troubleshooting

- **"Timeout waiting for strategy element" or an empty dashboard.** Make sure the integration is added ([step 2](#2-add-the-integration)) and Home Assistant was restarted, then reload the page with Ctrl+F5. In the phone app: **Settings → Companion app → Reset frontend cache**.
- **The dashboard was not created.** **Create the dashboard** must be on when you add the integration; the dashboard is created on the first page an administrator opens after setup. Reload the page. If it is still missing, create it by hand with [step 3](#3-create-the-dashboard).
- **A camera tile says "No picture".** The camera shows as on in Home Assistant but gives no picture: check the camera itself or its integration's settings (printer cameras, for example, need LAN live view turned on). The tile recovers by itself when the picture comes back.
- **No Lemur Home Dashboard in the sidebar.** The page is visible to administrators only. The dashboard works for everyone.
- **A device is missing.** The automatic layout finds devices through Home Assistant areas; devices without an area are collected in the **Other** tab. In the admin panel you can add any device to any section with **Add**.
- **The dashboard opens in HA's editor and changes don't show up in the panel.** "Take control" was probably used. Turn the contents back into the [two-line code](#3-create-the-dashboard) in the raw configuration editor.
- **A section doesn't fit.** The admin panel's preview marks it; use fewer items, move the section to another column or widen the column.
- **Still stuck?** [Open an issue](https://github.com/mendebur-lemur/lemur-home-dashboard/issues); include your Home Assistant version, browser and device and we'll take a quick look.

## The Lemur family

Each one installs on its own; installed together, they recognize each other.

| | What it does | Install |
|---|---|---|
| **Lemur Home Dashboard** (this repository) | A ready-made tablet dashboard set up with one line, with its own admin panel | [![Open in Marketplace / HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-home-dashboard&category=integration) |
| **[Lemur Light Effect Card](https://github.com/mendebur-lemur/lemur-light-effect-card)** | An effect screen that manages every effect-capable light room by room. When installed, the dashboard gets an Effects button and effect buttons. | [![Open in Marketplace / HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-light-effect-card&category=integration) |
| **[Lemur Halo Cards](https://github.com/mendebur-lemur/lemur-halo-cards)** | Eight cards that tell the state with a coloured halo: climate, sensor, weather, vacuum, energy, security... All eight are bundled with the dashboard and can be added from the card picker; install it separately to use them on other dashboards. | [![Open in Marketplace / HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-halo-cards&category=plugin) |

## Development

```bash
python3 build.py          # bundles src/ into a single file in custom_components/.../frontend/
pip install -r tests/requirements.txt && pytest   # integration tests
node --test tests/*.test.js                       # browser-side safety checks (src/safe.js)
```

**Security:** A pet's feeder service must be in an allowed domain (switch, button, input_button, timer, script, fan, number, select, esphome, notify, input_boolean, light) and the notification target must be `notify.*`. A second "fed" within a minute is not counted. Non-admin users do not see the feeder service or the notification target. Restoring a backup checks the tabs and pets and shows the services that will run in the confirmation.

Settings are kept in `.storage/lemur_home_dashboard`. The dashboard is generated by the `custom:lemur-home-dashboard` strategy; each tab is a view holding a single `custom:lemur-home-dashboard-card`.

## License

The code is licensed under **[GPL-3.0](LICENSE)** with the additional attribution terms in [NOTICE.md](NOTICE.md):

- Anyone can use, change and share it.
- Any project that uses or builds on this code must **release its own source code under the same license**; it cannot be turned into a closed-source product.
- Copies and modified versions must keep this attribution line: *Based on Lemur Home Dashboard by mendeburlemur — https://github.com/mendebur-lemur/lemur-home-dashboard*

Images, videos and documentation are licensed under **[CC BY-NC-SA 4.0](docs/LICENSE.md)**: they can be shared with credit, for non-commercial purposes and under the same license.

v0.1.0 and earlier were released under the MIT license; MIT still applies to those versions.
