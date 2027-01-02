<div align="center">

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/hero.webp" alt="Lemur Home Dashboard" width="100%">

<br>

<a href="https://github.com/mendebur-lemur/lemur-home-dashboard/releases/latest"><img src="https://img.shields.io/github/v/release/mendebur-lemur/lemur-home-dashboard?style=flat-square&label=release&color=F2A93B&labelColor=1b2029" height="22"></a> <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-home-dashboard&category=integration"><img src="https://img.shields.io/badge/HACS-Marketplace-41BDF5?style=flat-square&labelColor=1b2029" height="22"></a> <img src="https://img.shields.io/badge/Home%20Assistant-2024.8%2B-18BCF2?style=flat-square&labelColor=1b2029" height="22"> <a href="https://github.com/mendebur-lemur/lemur-home-dashboard/stargazers"><img src="https://img.shields.io/github/stars/mendebur-lemur/lemur-home-dashboard?style=flat-square&label=stars&color=8A5CF6&labelColor=1b2029" height="22"></a>

<b><a href="README.md">Türkçe</a></b> · English

<b><a href="#installation">Installation</a> · <a href="#live-tiles">Live tiles</a> · <a href="#control-cards">Control cards</a> · <a href="#energy">Energy</a> · <a href="#admin-panel">Admin panel</a> · <a href="#phone">Phone</a> · <a href="docs/GUIDE.md">Illustrated guide</a></b>

</div>

<br>

Add the integration and the dashboard builds itself from the devices in your home: rooms, lights, scenes, climate, covers, media, cameras and energy. Designed for wall tablets, with its own layout on phones.

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/demo.webp" alt="The dashboard in use" width="100%">

<table>
<tr>
<td width="25%" valign="top"><b>Builds itself</b><br>No code. Rooms come from your Home Assistant areas.</td>
<td width="25%" valign="top"><b>Needs no add-ons</b><br>Cards, icons and drawings are bundled. No other card or theme needed.</td>
<td width="25%" valign="top"><b>Edited by dragging</b><br>On the dashboard itself. Changes reach every screen at once.</td>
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

You choose the look (**Look → Drawing**). The default is **Plain**:

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/styles.webp" alt="Plain, Coming alive and Full tile" width="100%">

- **Plain:** an icon without motion.
- **Live icon:** the icon moves while the device runs.
- **Scene on large tiles / Scene on every tile:** the tile becomes a small scene lit by the device. **Coming alive** shows only the device while it is off, **Full tile** shows the whole room.

The right drawing is found from the icon, the name or the model (such as Philips Hue or Govee); tap the tile to change it. It can also be set for one box or one tile.

## Control cards

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/cards.webp" alt="Live control cards: climate, vacuum, appliance tracking, values and media" width="100%">

Air conditioners, radiators, boilers, vacuums, media, appliance tracking and values share one size, with a drawing of the device on the left. The colour of a value card tells what it means: **Comfortable** is green, **Ventilate** yellow, **Low** red. When the washer or dishwasher is done the card turns green; press ✓ once you have emptied it.

The cards come in a **Live**, **Halo** and **Plain** look (**Look → Climate cards**).

## Scenario and room buttons

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/buttons.webp" alt="Scenario buttons coming alive" width="100%">

- **Scenario buttons:** come alive when pressed, or the last scenario stays alive until another one runs.
- **Room buttons:** the selected room, or the rooms with a light on, come alive. A light you never turn off (such as a TV sync box) can be left out.

## Covers

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/covers.webp" alt="Cover drawings: roller, zebra, venetian, pleated, roman, vertical, panel, shutter" width="100%">

Roller, zebra, venetian, pleated, roman, vertical and panel blinds, shutters, awnings and curtains, all drawn at their real position. Hold a tile for the [cover window](#cover-window) and drag the cover with your finger.

## Energy

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/energy.webp" alt="Live energy cards" width="100%">

Home power now, categories, top consumers, daily usage and the last 24 hours come on a ready page. With solar and a battery the energy flow is drawn too. No other add-on needed.

- Devices that measure power are added with one tap; the others can be estimated or taught.
- Tiered and time-of-use prices, a yearly limit and your bills are counted.
- A **Standard** and a **Live** look (**Look → Drawing**). With Live, the drawing of a device lights up while it draws power.

## Dashboard profiles

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/profiles.webp" alt="Living room wall, phone and bedside tablet" width="100%">

Separate dashboards for different screens. Each one has its own rooms and look; energy, pets and season stay shared. Create one with **Settings → More than one tablet → New tablet layout…**, press **Create a dashboard for this tablet**, then open the new dashboard on that screen.

## Phone

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/phones.webp" alt="Phone: categories at the bottom, live tiles, the light window from the bottom" width="100%">

No separate dashboard needed; the same one switches to its own layout on a phone. Categories or rooms at the bottom, a room strip on top. Order, visibility and look can be set for the phone alone; the tablet stays the same.

## Light and cover windows

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/windows.webp" alt="The light window and the cover window" width="100%">

Hold a tile. For a light: brightness, white tones, a colour wheel, effects and segments. For a cover: its real position and the slat angle. You can switch to Home Assistant’s own dialog.

## Admin panel

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/guide/en/add.webp" alt="Admin panel: the dashboard on the left, the device list on the right" width="100%">

Your own dashboard on the left, four categories on the right: **Add**, **Look**, **Energy**, **Settings**. Every change is saved at once; undo it if you don’t like it.

- **Drag and drop:** take a device from the list and drop it where you want it. It takes the shape of the box it enters; resize it from its corner.
- **Tap to edit:** tap a tile, a box or a room button on the dashboard and its settings open on the right.
- **Try it:** the dashboard works like the real one, on the screen only if you prefer.
- **i:** shows what every setting does with a small sample of the dashboard. You can also type what you are looking for in the box on top.

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/guide/en/style.webp" alt="Look: tile drawing and buttons with small samples" width="100%">

## And also

<table>
<tr>
<td width="50%" valign="top">

- **Setup in three steps:** pick rooms and devices, get a dashboard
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

4. Close the editor. The dashboard builds itself from your areas: a **Home** page (lights, scenes and controls for the whole house) and one page per room.

If you choose **"Take control"** in Home Assistant's own editor on this dashboard, it becomes a fixed dashboard and disconnects from Lemur Home Dashboard. Always edit from Lemur Home Dashboard in the sidebar.

For kiosk use on a tablet, **Hide top bar** and **Hide sidebar** in the [Settings](#settings) turn off Home Assistant's header and sidebar on this dashboard only.

### 4. Edit in the admin panel

You can use it without touching anything. To change things, open **Lemur Home Dashboard** in the sidebar. The automatic layout is saved on your first change, and from then on everything is edited here. **Start** at the top of the **Add** category sets the dashboard up in three steps with what you choose:

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/guide/en/autosetup.webp" alt="Set up the dashboard in three steps" width="100%">

## Details

Tap a title to open it. For a walkthrough with pictures see the [guide](docs/GUIDE.md); the same guide is in the admin panel under **Settings → Help**.

<details>
<summary><b>All features</b></summary>

- **A dashboard that sets itself up.** Adding the integration also creates the dashboard; you write no configuration. Rooms come from your Home Assistant areas; lights, scenes, air conditioners, radiators, vacuums and media players are found in those areas.
- **No other add-ons needed.** One install from Marketplace (or HACS); no mushroom, card-mod, bubble-card or any other card or theme. The Lemur Halo cards (climate, vacuum, sensor, weather, energy, security, room, light) are bundled.
- **Everything from the admin panel.** In the **Lemur Home Dashboard** page in the sidebar the dashboard itself is in front of you: drag devices onto it, tap anything to open its settings on the right. Changes reach every tablet in the house at once and every step can be undone. **Try it** runs the dashboard like the real one without leaving the panel; the **i** in the corner of every setting shows what it does with a small sample.
- **Live tiles.** A device that is off sits on its tile as a plain drawing; when it turns on the drawing comes alive, its light falls in its own colour and the surroundings appear. There are over 230 drawings for lights, appliances, kitchen, climate, media, garden and security. Details [below](#live-tiles).
- **Icon picker.** Choose room, light and button icons from a list: suggestions that fit first, all Home Assistant icons when you search.
- **Its own icon set.** Every icon on the dashboard is drawn from 1751 built-in colourful icons; an `mdi:` name that isn't in the set is drawn with Home Assistant's flat icon. In the default **Automatic** style, devices that are off are grey and devices that are on are colourful; you can also make them all colourful or all grey.
- **Slider light bars.** A lights box can show horizontal bars instead of square tiles: tap to toggle, swipe sideways to change brightness, and the bar fills to the brightness in the light's colour. Bars on phones only, tiles on tablets, is an option too.
- **Light window.** Hold a light tile to open a light window with a big brightness slider, white tones, a colour wheel, preset colours, effects and (if the light has them) segments. You can switch to Home Assistant's own dialog in the settings.
- **Instant response.** Tap a light, switch or fan and the tile changes without waiting for the device; turning a light on shows its last colour. If the device reports something else, the real state is shown.
- **Feeding card.** A feeding reminder for a cat, dog, fish...: green on time, red when late; tap "Fed", get a phone notification when late, optionally run an automatic feeder.
- **Cover window.** Hold a cover tile for a window drawing that shows the cover at its real position, with Open, Stop and Close below. Six designs (center opening and one-side curtains, shutter, roller shade, venetian and vertical blinds); drag the drawing to fine-tune the position, and the slat angle on blinds.
- **Energy tracking, no other add-on.** A ready Energy page: home power now, categories, top consumers now, daily usage, the last 24 hours; with solar, the energy flow and the battery. Devices that measure power are added with one tap; the others get a virtual measurement (a light by brightness, a TV by state, a fridge from the label's yearly kWh). Tiered prices, a yearly limit and bills for the real unit price. No notifications: tips like "AC on for 3 hours" quietly rotate under the Halo. Definitions from another add-on are imported in one go; smart devices that don't measure are taught once with a plug, and light measurements are shared in a common pool.
- **Cameras.** Cameras show as snapshot tiles that refresh every few seconds; tap one for the live view. A tile says so when the camera is off or gives no picture.
- **Card picker.** Pick Halo cards, Home Assistant cards and installed custom cards from a list; they are added with the card's own visual editor and a live preview.
- **Backup control and wall switches.** A lamp that shows up in two integrations (e.g. Govee LAN and Matter) gets a backup: the command goes the fast way, and if the lamp does not answer it is sent again through the backup. A wall relay that only gives a signal is bound to a lamp; the switch keeps working even when the internet or Wi-Fi comes and goes.
- **Second line and templates.** State, last changed or an attribute under a tile; Home Assistant templates in the name and second line. A button can ask before running.
- **Fits any screen.** The dashboard scales with the screen; it keeps the same proportions on 16:10, 4:3 and wide screens and runs smoothly on old tablets (iOS 12). Phones, phones held sideways and tablets held upright get their own layout.
- **Setup in three steps.** **Start** asks which rooms and devices to bring, how the dashboard should look and how it works on the phone. The preview on the left is a made-up home: even with just a few devices you see where the dashboard can go. Undo takes it back.
- **Look.** Tile drawing, buttons, energy cards, background, top strip, climate cards, light popup and phone in one category, with a small version of the dashboard above the choices.
- **Its own phone layout.** Room buttons scroll sideways, boxes stack, buttons are thumb-sized. Optionally the rooms or categories (Lights, Climate, Scenes) move to the bottom of the screen, lights go one per row and the light window slides up from the bottom.
- **Seasonal climate.** Air conditioners in summer, radiators in winter; automatic or by hand.
- **Light effects (optional).** If [Lemur Light Effect Card](https://github.com/mendebur-lemur/lemur-light-effect-card) is installed, an Effects button appears in the top bar and the playing effect shows on the tiles.
- Turkish and English interface.

</details>

<details>
<summary><b>The dashboard: boxes and taps</b></summary>

Room buttons and a clock at the top, columns below. Each column holds one or more boxes. Anything can go into any box; the kinds are just a start:

| Box | What it shows | On tap |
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
<summary><b>Admin panel and settings</b></summary>

**Lemur Home Dashboard** in the sidebar (administrators only). The [guide](docs/GUIDE.md#editing) walks through it with pictures; this is the short list.

- **Add a device:** pick the kind first (lights, plugs, covers, climate, temperature, doors...), then open the room. Drag the device onto the dashboard, or tap it and show its place. A device with many parts is one row. Forgot a name? Turn the device on or off at home and it shows up on top under **Changed just now**.
- **Box:** the frame that holds devices. Anything goes into any box: lights, plugs, covers, scenario buttons, climate, cameras, values, cards. Move it by its handle; tap it for its title, tiles or bars, items per row, spacing and alignment.
- **Colour of the place:** while dragging, a red place is too narrow and an orange one is full (the box scrolls).
- **Tile settings:** name, icon (on and off can differ), size, shape (tile, button, row, Halo), drawing, colour (also by value or state), a second line under the name, what a tap and a hold do, and when it shows. The name and second line accept Home Assistant templates; a button can ask before running.
- **Icon picker:** the 1751 icons of the dashboard, fitting ones first. You can type an `mdi:...` name too. With Light Effect Card installed its 356 effect icons are there as well.
- **Rooms:** **Add → Add a room** brings the rooms of your home with their devices; ready **Cameras** and **Energy** pages are there too. Drag the room buttons on the dashboard to order them. A room has 1 to 6 columns or a free grid.
- **Add a card:** the dashboard’s cards, Home Assistant cards and installed custom cards, with their own visual editors or YAML. A button can also open a card in the dashboard’s window.
- **Energy values:** power of the home and of each room, usage today, costs and the period-end estimate go into any box.
- **Camera:** choose how often the picture refreshes (5 s to 1 min) and how many cameras stand in a row. Pictures do not refresh while the room is not on screen.
- **Feeding card:** kind (cat, dog, fish, bird, rabbit, hamster, guinea pig, chinchilla, hedgehog, turtle, lizard, snake, chicken, other), every N hours or at set times, a notification when late, an optional automatic feeder. Home Assistant gets a feeding sensor (ok, soon, due, late, never) and a "fed" button for every pet, plus the `lemur_home_dashboard.feed` service.
- **Backup control:** pick the second copy of a lamp that shows up in two integrations. If the lamp does not answer within a few seconds the same command goes through the backup, and an orange dot stays in the corner of the tile for 30 minutes. Automations can use the same with the `lemur_home_dashboard.control` service.
- **Wall switches (Settings):** a relay that only gives a signal and does not cut the power (Sonoff, ESPHome...) is bound to a lamp. Pressing it by hand toggles the lamp; changes made by Home Assistant are ignored. You get a warning if an enabled automation uses the same switch.
- **Preview screens:** Tablet 16:10, Tablet 4:3, Wide 16:9, Portrait, Phone, Wall, Custom and This screen. With **Phone** selected your changes go to phones only.
- **Undo:** every change can be undone (button or Ctrl+Z). **Settings → Backup** downloads everything in one file, sets the dashboard up from scratch or goes back to the automatic layout.

![Icon picker](https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/guide/en/icons.webp)

### Settings

They apply to every tablet in the house.

The **Look** category:

- *Drawing:* tiles, scenario buttons, room buttons and energy cards, plain or live (see [Live tiles](#live-tiles)).
- *How lights look:* **Tiles** or **Slider bars**.
- *Icon color:* Automatic (off is grey, on is colourful), Colourful, Flat or Single colour.
- *Background:* 30 effect colours (Meditation by default), Dark, Black, any colour or your own picture (an address like `/local/background.jpg`).
- *Top strip:* size and alignment of the room buttons, clock, date, weather. **Brightness on the clock** (optional): swipe the clock area to change the lights that are on in that room together.
- *Climate cards:* **Live**, **Halo** or **Plain**.
- *Light popup:* what a hold opens: the dashboard’s window, Home Assistant’s or the effect screen; the ready white tones and colours.
- *On the phone:* navigation, lights, box frames, icons and background just for phones.
- *Effects button:* with Light Effect Card installed.

The **Settings** category:

- *Screen and language:* Turkish, English or automatic; the scale of the dashboard; **Hide top bar** and **Hide sidebar** (on this dashboard only; on phones and tablets or everywhere).
- *Summer and winter:* air conditioners in summer, radiators in winter. Automatic: May-September is summer.
- *More than one tablet:* [dashboard profiles](#dashboard-profiles).
- *Update, Backup, Help:* installs new versions, saves the dashboard to a file, reports a problem on GitHub (no room, device or person names are added).

</details>

<details>
<summary><b>Light window</b></summary>

### Light window

Hold a light tile. At the top a big brightness slider (drag it) and a power button, below it panes:

- **Colour:** white tone buttons from 2200 K to 6500 K, a colour wheel and preset colours. If the light only supports white, only the white tones are shown.
- **Effect:** the light's own effects. With Light Effect Card installed, the effect screen opens for the lamp's room.
- **Segment:** on strips and lamps with segments, pick single segments and colour them.

The window closes with the back button, Esc or ✕. You can switch to Home Assistant's own device dialog in the settings.

</details>

<details>
<summary><b>Cover window</b></summary>

### Cover window

Tap the tile to open or close the cover; tap it again while it moves to stop it. For the window, long press the tile. At the top you see the name and state (opening, closing, how far open), in the middle a window drawing that shows the cover at its real position, and below **Open**, **Stop**, **Close**. While the cover moves, pressing the same button again stops it. If the device supports a position, drag the drawing to fine-tune it.

There are six designs: center opening curtain, one-side curtain, shutter, roller shade, venetian blind and vertical blind. Tap the cover in the panel and pick one under **Cover drawing**; on Auto it follows the device type. One-side curtains and vertical blinds also let you choose which side they gather to (left, right, or both sides for vertical blinds). Venetian and vertical blinds get a second Open, Stop, Close row for the slat angle when the device supports it. If a separate motor turns the slats (a second cover entity in Home Assistant), pick it as the **Slat angle motor** in the same place; the slat row then drives that motor, with 0-100% presets if it reports a position.

In the automatic layout, covers show on the page of their room after the lights.

</details>

<details>
<summary><b>Energy: devices, prices, bills, teaching</b></summary>

Home power now, categories, the devices drawing the most right now, daily usage, the last 24 hours and standby usage; with solar, the energy flow and the battery. **Add → Add a room → Energy page** sets them all up on a ready page; single cards come from **Add → Add an energy card**. If **Energy** is picked while setting up the dashboard, an Energy page is added at the end. No other add-on is needed.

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
- **Solar and battery:** two switches, **I have solar** and **I have a battery**; only what you turn on shows its settings. Solar: production power (and its kWh sensor if there is one). Battery: power, charge and capacity; charged, discharged and lost this period, and on a time-of-use tariff what the battery saved. The grid comes from the home meter, or is picked here without one. A battery without solar gets a flow card without the sun; when the grid is down and the home runs on the battery it says **No grid**. The flow card is added to the Energy page with one tap.
- **Devices:** a list grouped by room or category, search, filters and a status on every device (Measured, Learned, Ready table, Estimated, Check). Editing opens on the right. **Add lights** adds the untracked lights in HA by room, together.
- **Home and room totals:** `sensor.lhd_ev_power`, `sensor.lhd_ev_energy` and `sensor.lhd_oda_<room>_power` / `_energy` for every room. Real Home Assistant sensors with history, usable in automations. They are never added to the Energy settings as devices.
- **Shared plug:** if one measuring plug feeds several devices (e.g. the computer, monitors and an LED strip on a desk), tick the other tracked devices under **Devices on this plug** in the plug's settings. Their power is taken off the plug and what is left gets a row of its own with its own name (`sensor.lhd_<name>_net_power` and `_net_energy`). The cards and Home Assistant's Energy page show the rest and the ticked devices instead of the plug's total, so nothing is counted twice.
- **Learn:** teach a smart device that does not measure power its real values with a plug that does, once; then move the plug to another device. For a light the shared pool is checked first; otherwise the dashboard measures standby, a short color probe, then every white tone (5 × 8 brightness steps) and color (12 hues × 2 saturations × 8 brightness steps). Each step waits until the plug's reading settles; depending on the plug it takes 20 minutes to 1.5 hours. It runs in the background: it can be paused, stops if the light is changed from elsewhere, and puts the light back as it was. Power is then read from the table for the light's current mode (white tone, color, brightness). The light's own effects are measured one by one too, with a brightness curve on a few of them (effects can be skipped). It applies to other lights of the same model with one tap. A plug runs one measurement at a time; two lights on the same bridge are not measured together, and several measurements on different plugs can run at once. For non-smart always-on devices like a fridge the dashboard keeps the plug's long-term average (a day, a week; it tells you when it has settled) and saves the device at that wattage; when adding a new device, "Save and learn" starts right away. For devices with states (TV, console, AC) the dashboard listens to the plug and the state together and fills in each state's average.
- **Shared pool:** light models measured by the project's author come as ready tables and can be used without measuring. To keep the measurements consistent, sending to the pool is closed for now; anyone can still measure their own light with **Learn**. LED strips are kept per meter and scaled to your length and adapter power. For lights not in the pool, an open measurement library is checked too.
- **Price and tariff:** price from the last bill (amount ÷ kWh, taxes included), one price, tiered (lower and upper price and a daily limit; the period's limit is the daily limit × days) or time of use (day 06-17, peak 17-22, night 22-06; how your use falls across the hours comes from Home Assistant's records). Three steps: the tariff, the price of 1 kWh, how the year is going; it works without bills (the year's total comes from Home Assistant's records, from the grid meter if there is one). Official tier and time-of-use prices fill in with one tap. The **yearly limit** is explained in plain words: this year's total (since 1 January), the year end at the current rate and, if the limit will be crossed, the date the last-resort price starts (the 1st of the third month after the month crossed). The limit is 3,000 kWh; 2026 usage counts against it too (EPDK, 30 October 2026). On the last-resort tariff, the figures use that price.
- **Bills:** period, kWh and amount. The dashboard adds up what it measured in that period; the difference becomes a grey **Not measured** category tile. This year's bills (or the total from 1 January to the last bill) start the yearly limit tracking.
- **Tips:** no notifications. A device left on for long (default above 300 W for 3 hours), night standby, a daily goal (optional), nearing the yearly limit and solar surplus rotate in one line under the Halo. Tap to open the device; hold to hide that tip on that screen. A small dot on the button of the Energy page is optional (off by default).
- **Import:** virtual power devices and groups set up with another add-on are scanned; what will happen (categories, devices, their kinds, old and new total) is shown first, and on confirming they come in and the dashboard's sensors replace the old entries in the Energy settings. Nothing in that add-on changes; once the figures match it can be removed.
- **Data source and Look:** sync with the Energy settings (the dashboard manages its own device, category and solar entries and leaves the others alone), the home's total and standby power sensors, Halo color limits, live watts on light/plug tiles, marking estimated values and the not measured tile.

</details>

<details>
<summary><b>Phone layout</b></summary>

When the screen is narrower than 700 pixels, a phone is held sideways (less than 500 pixels high) or a tablet is held upright, the dashboard switches to its phone layout: room buttons become a strip that scrolls sideways, boxes stack, scenes sit in two columns and the page scrolls. The number of tiles per row grows with the width (3 on a phone, 6 on an upright tablet). No separate dashboard needed; the same dashboard opens in tablet layout on a tablet and phone layout on a phone.

The **Look → On the phone** options are independent of each other, so any combination can be chosen. Tablets are not affected:

- *Navigation:* **Categories at the bottom** (default), **Rooms at the bottom** (room buttons at the bottom of the screen, like an app; the room name and clock on top) or **Rooms on top** (the old layout above). **Categories at the bottom** (Lights, Climate, Scenes, Cameras when there are cameras and, with Light Effect Card installed, Effects). A category page shows the boxes of that kind from every room on one page, under the room names. Lights have a room strip on top; swipe left and right to move between rooms, and **All** shows every light in the home (a lamp in two rooms appears once).
- *Lights:* **As in the box**, always **Tiles** or **One per row** (each light a row: tap to toggle, swipe for brightness).
- *Light window from the bottom* (on by default): The window opened by holding a light slides up from the bottom; pull it down to close.
- *Phone-only layout:* Select **Phone** in the preview and your changes apply to phones only; the tablet stays the same. The order, name, icon and visibility of room buttons, the order, visibility, look and tiles per row of boxes, and the order and visibility of items can be set separately. **Make the phone match the tablet** removes everything phone-only. The rooms themselves, devices, their names and icons are shared with the tablet.

These options also show in the **Phone** preview of the admin panel.

</details>

<details>
<summary><b>Light effects (optional)</b></summary>

### Light effects (optional)

If [Lemur Light Effect Card](https://github.com/mendebur-lemur/lemur-light-effect-card) is installed too, the dashboard recognizes it on its own, and the admin panel tells you on first open:

- **Effects in the top bar:** Appears next to the room buttons on its own; tap it and the effect screen opens full screen for that room. Can be turned off under **Look → Effects button**.
- **Effect screen button:** Can also be added to a scenario box (**Add a card**).
- **Effect buttons:** The room's effects are listed under **Add a device → Scenarios** too; the chosen effect starts with one tap. A **Stop effect** button can be added too.
- **The playing effect shows:** While an effect plays in a room, that room's light tiles glow in the effect's colours and the effect's button lights up.
- **From the light window to the effect screen:** The Effect pane in the light window opens the effect screen for the lamp's room. Under **Look → Light popup** you can make holding a light open the effect screen directly.

If it isn't installed, these buttons don't show on the dashboard and nothing else changes.

</details>

## Updating

The easiest way is the admin panel: **Settings → Version and updates → Check for updates**. If there is a new version, **Update** downloads it and **Restart** restarts Home Assistant.

Or from Home Assistant:

1. **Update** from the update notice in **Settings**. Or in Marketplace (HACS on older versions): **Lemur Home Dashboard → ⋮ → Update information**, then **Download**.
2. Restart Home Assistant.

After an update, if the dashboard or the admin panel is open, a "A new version is installed, reload the page to use it" notice shows at the top; press **Reload** to open the new version. The page never reloads by itself. Your rooms, boxes and settings are kept across updates.

## Troubleshooting

- **"Timeout waiting for strategy element" or an empty dashboard.** Make sure the integration is added ([step 2](#2-add-the-integration)) and Home Assistant was restarted, then reload the page with Ctrl+F5. In the phone app: **Settings → Companion app → Reset frontend cache**.
- **The dashboard was not created.** **Create the dashboard** must be on when you add the integration; the dashboard is created on the first page an administrator opens after setup. Reload the page. If it is still missing, create it by hand with [step 3](#3-create-the-dashboard).
- **A camera tile says "No picture".** The camera shows as on in Home Assistant but gives no picture: check the camera itself or its integration's settings (printer cameras, for example, need LAN live view turned on). The tile recovers by itself when the picture comes back.
- **No Lemur Home Dashboard in the sidebar.** The page is visible to administrators only. The dashboard works for everyone.
- **A device is missing.** The automatic layout finds devices through Home Assistant areas; devices without an area are collected on the **Other** page. In the admin panel **Add a device** puts any device where you want it.
- **The dashboard opens in HA's editor and changes don't show up in the panel.** "Take control" was probably used. Turn the contents back into the [two-line code](#3-create-the-dashboard) in the raw configuration editor.
- **A box doesn't fit.** If the content is too long the box scrolls. Use fewer items, move the box to another column or widen the column.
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

**Security:** A pet's feeder service must be in an allowed domain (switch, button, input_button, timer, script, fan, number, select, esphome, notify, input_boolean, light) and the notification target must be `notify.*`. A second "fed" within a minute is not counted. Non-admin users do not see the feeder service or the notification target. Restoring a backup checks the rooms and pets and shows the services that will run in the confirmation.

Settings are kept in `.storage/lemur_home_dashboard`. The dashboard is generated by the `custom:lemur-home-dashboard` strategy; each room is a view holding a single `custom:lemur-home-dashboard-card`.

## License

The code is licensed under **[GPL-3.0](LICENSE)** with the additional attribution terms in [NOTICE.md](NOTICE.md):

- Anyone can use, change and share it.
- Any project that uses or builds on this code must **release its own source code under the same license**; it cannot be turned into a closed-source product.
- Copies and modified versions must keep this attribution line: *Based on Lemur Home Dashboard by mendeburlemur — https://github.com/mendebur-lemur/lemur-home-dashboard*

Images, videos and documentation are licensed under **[CC BY-NC-SA 4.0](docs/LICENSE.md)**: they can be shared with credit, for non-commercial purposes and under the same license.

v0.1.0 and earlier were released under the MIT license; MIT still applies to those versions.
