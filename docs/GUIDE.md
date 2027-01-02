# Lemur Home Dashboard guide

Everything the dashboard can do, in order. The same guide is in the admin panel under **Settings → Help**. It covers 0.39 and later; for older versions see the [0.38 guide](https://github.com/mendebur-lemur/lemur-home-dashboard/blob/v0.38.0/docs/GUIDE.md). [Türkçe](REHBER.md)

## Using

### 1. The dashboard at a glance

![The dashboard at a glance](guide/en/dashboard.webp)

Room buttons and the clock at the top, columns below. Each column holds one or more boxes: lights, scenes, climate, vacuum, media, cameras, values and cards.

The dashboard builds itself from the areas in your home: a **Home** page (lights, scenes and controls of the whole home) and one page per room. You can use it without touching anything.

Tap a room button to open the page of that room, with its lights, covers, climate devices and room scenes.

### 2. Lights

![Lights](guide/en/lights.webp)

Tap a tile: the light turns on or off at once. A light that is on gets a frame in its own colour; an unavailable device is dimmed.

In the **Sliders** look every light is a horizontal bar: tap to toggle, slide left or right for brightness. Plugs, covers and fans can sit in the same box; sliding a cover sets its position, a fan its speed.

Choose tiles or sliders under **Look** or in the settings of the box.

**Options**

- **Tiles**: Square tiles; tap to toggle, long press for the window.
- **Sliders**: Horizontal bars; slide for brightness (position for covers, speed for fans).
- **Auto on phone**: Tiles on the tablet, sliders on phones.
- **Tiles per row** (2 · 3 · 4 · 5 · 6): How many tiles fit in a row in the tile look.
- **Sliders per row** (1 · 2 · 3): How many sliders sit side by side.

### 3. Light window

![Light window](guide/en/light-window.webp)

Long press a light tile. A big brightness bar and a power button at the top, two views below:

**Colour:** white tones from 2200 K to 6500 K, a colour wheel and ready colours. **Effect:** the light's own effects. **Segment:** colour single segments of strips and lamps that have them.

Close it by tapping outside, with the back button, Esc or ✕. On phones it slides up from the bottom and closes when pulled down.

**Options**

- **Holding a light** (Light window · HA dialog · Effect screen): What opens on a long press of a light tile (Look → Light popup).
- **Light window from the bottom**: On phones the window slides up from the bottom and closes when pulled down (Look → On the phone).

### 4. Cover window

![Cover window](guide/en/cover-window.webp)

Tap a cover tile to open or close it; tap it again while it moves to stop it. Long press to open its window: the drawing shows the cover at its real position, with **Open**, **Stop**, **Close** below. While it moves, pressing the same button again stops it; drag the drawing to fine-tune the position.

There are six designs: center opening curtain, one-side curtain, shutter, roller shade, venetian blind and vertical blind. Tap the cover in the panel and pick one from the drawings.

Venetian and vertical blinds get a second row for the slat angle. If a separate motor turns the slats, pick it as the **Slat angle motor** there.

**Options**

- **Cover window** (Auto · Center opening · One side · Shutter · Roller shade · Venetian blind · Vertical blind): The drawing and buttons of the window. Auto picks from the device type.
- **Gathers to** (Left · Right · Both sides): For one-side curtains and vertical blinds, the side the cover gathers to.
- **Slat angle motor (optional)**: For venetian and vertical blinds, the cover entity of a separate slat motor. If it reports a position, 0-100% presets appear.

### 5. Scenes, climate, vacuum and media

![Scenes, climate, vacuum and media](guide/en/scenes.webp)

Scene buttons run a script, scene or automation with one tap; each has its own colour and icon.

Climate cards hold air conditioners and radiators: on/off, target temperature, mode and fan. Depending on the **Season** setting, air conditioners show in summer and radiators in winter.

The media box holds TVs and speakers; a tap opens the device window.

The vacuum card starts, pauses and sends it to the dock. Under **Look → Climate cards** pick **Halo** (big ring cards), **Simple** (one row per device that expands when tapped) or **Live** (the device itself comes alive on the left). An open Simple row has big buttons: for a vacuum Start/Pause and Back to dock, with Stop, Locate and Suction below; for climate Power, Mode, Fan and Swing.

**Options**

- **Season** (Automatic · Summer · Winter): Air conditioners in summer, radiators in winter. Automatic: May to September is summer (Look → Top strip).
- **Climate, vacuum and value cards** (Halo · Simple · Live): Halo shows big ring cards; Simple shows one row per device that expands when tapped; Live has the size of Halo with the device itself coming alive (Look → Climate cards).
- **Type** (Automatic · Air conditioner · Radiator): Whether a climate item is an air conditioner or a radiator (item settings).
- **Temperature sensor**: The room temperature shown on the card; empty uses the device's own value.
- **Humidity sensor**: The humidity shown on the card.
- **Outdoor temperature sensor**: The radiator card shows the heating need when it is cold outside.
- **Device controlled together**: A second device that gets the same commands (e.g. a second radiator in the room).

### 6. Cameras

![Cameras](guide/en/cameras.webp)

A camera tile shows a snapshot and refreshes it every few seconds (5 s to 1 min in the item settings). It does not refresh while the room is not on screen.

Tap the tile and the live view opens in the largest window that fits the screen.

**Add → Add a room → Cameras page** gathers every camera on one page; choose how many cameras sit in a row.

**Options**

- **Picture refresh** (5 s · 10 s · 30 s · 1 min): How often one camera refreshes (item settings).
- **Picture refresh**: The same setting for every camera in the box (box settings).
- **Cameras per row** (Auto · 1 · 2 · 3 · 4): Cameras per row; Auto fits as many as the box allows (at most 2 on phones).
- **Cameras page**: Add → Add a room: every camera on one page.

### 7. Feeding card

![Feeding card](guide/en/pets.webp)

Feeding tracking for your pets: every N hours or at set times of day.

The card is green on time, yellow when it is close, orange when it is due and red when late. Tap to log "Fed" (tap again within 10 s to undo), long press for the last feedings.

It can send a notification when late and run an automatic feeder. Add it to a box as a **Pet**.

For every pet Home Assistant gets a "<name> feeding" state and a "<name> fed" button to use in automations.

**Options**

- **Kind** (Cat · Dog · Fish · Bird · Rabbit · Turtle · Other): Sets the card's icon.
- **When to feed** (Every N hours · At set times of day): The feeding schedule.
- **Every how many hours**: The interval for Every N hours.
- **Times (comma separated)**: The times for At set times of day (e.g. 08:00, 20:00).
- **Soon warning (min before)**: How many minutes before the card turns yellow.
- **Grace time (min)**: How long after the time before it turns red.
- **Notify when late**: Sends a Home Assistant notification when late.
- **Automatic feeder (optional)**: Runs a service when you log a feeding (e.g. a feeder button).

### 8. Energy

![Energy](guide/en/energy.webp)

Home power now, categories, the devices drawing the most right now, daily usage and the last 24 hours on one page; with solar or a battery, the energy flow and the battery. Devices and categories come from the dashboard's Energy page (or, without them, from "Individual devices" in Home Assistant's Energy settings); the charts from Home Assistant's own history.

The Halo ring turns from green to red with usage. Tap a category tile for that category's devices, tap a device row for its more-info window. The standby card shows what the home draws when nothing is in use, and what that adds up to in a year.

**Add → Add a room → Energy page** sets up a ready page. Cards can also be added one by one with **Add → Add an energy card**. Every card has five looks; while choosing, each is drawn as a small preview with your data. When the box gets small the card shows less.

Energy values can go into any box: home power now, today's usage, today's and this month's cost, the period-end estimate, the year's total, the share not measured, and each room's power and usage today. Find them under Add → Add an energy card or Add a device → Energy. They come in the look that fits the box: a tile next to lights, a button next to scenes, a Halo next to climate cards.

The home and room totals are real sensors in Home Assistant (sensor.lhd_ev_power, sensor.lhd_oda_<room>_power and _energy) that automations can use. Light and plug tiles can also show live watts in their corner (Energy → Look and data → Watts on light tiles); for a light group it is the sum of its lights.

**Tips** send no notifications: they rotate in one line under the Halo (e.g. "AC on for 3 hours") and the related device's row gets an orange edge. Tap to open the device; hold and that tip won't show again on that screen.

**Options**

- **Card** (Home power now · Category tiles · Top consumers now · Daily usage · Last 24 hours · Standby usage · Solar and grid flow · Battery · This month and tariff · Home meter · Tips): Added to a box as an Energy card; change its kind in the item settings. The flow and battery cards fill once solar or a battery is turned on on the Energy page.
- **Look**: Five looks per card (e.g. Home power now: ring, gauge, breakdown ring, number and curve, level bar). The first is the card's default.
- **Details below**: Under the Halo: today's kWh, cost and this month's cost (without a price, monthly usage at this rate).
- **Tier and yearly limit bars**: Under the Halo: this month's tier bar and this year against the yearly limit.
- **Columns** (Auto · 2 · 3 · 4): Category tiles per row. Auto follows the number of categories (2 side by side, 4 two by two, 6 three by two).
- **Order** (Order in Categories · Highest first): The order of category tiles: as in Energy → Categories, or highest first.
- **Uncategorized tile**: The total of devices without a category; always last, can be turned off.
- **Small chart** (24 hours · 7 days · None): The small chart on a category tile; all categories share one scale.
- **How many devices** (3 · 5 · 6 · 8 · 10): How many devices the top consumers list shows.
- **Category**: Limits the list to one category.
- **Hide idle devices**: Devices under 2 W are not listed.
- **Days** (7 · 30): How many days the daily usage chart shows.
- **Unit** (kWh · Money): Daily usage in kWh or money.
- **Lines** (Categories · Total): Last 24 hours as category lines or one total.
- **Small energy values**: Under Add an energy card: the chosen value is added in the look that fits the box, the same size as the other items.
- **Energy page**: Add → Add a room: a ready Energy page.

### 9. Light effects (optional)

![Light effects (optional)](guide/en/effects.webp)

If Lemur Light Effect Card is installed too, the dashboard finds it by itself: an **Effects** button appears in the top bar and opens the effect screen for that room.

Effect buttons can be added to scenes; while an effect plays, the room's light tiles glow in its colours.

If it is not installed these buttons do not show and nothing else changes.

**Options**

- **Effects in the top bar**: The button in the top bar that opens the effect screen (Look → Effects button).
- **Effects inside the aligned area**: Keep Effects inside the aligned area when room buttons are aligned to a column (Look → Top strip).
- **Effect screen**: A scene button that opens the effect screen.
- **Stop effect**: A button that stops the room's effect.
- **Effect screen**: A long press on a light opens the effect screen directly (Look → Light popup).

### 10. On phones

![On phones](guide/en/phone.webp)

The same dashboard switches to a phone layout by itself; no second dashboard needed. Upright tablets use the same layout.

Navigation can be categories at the bottom (Lights, Climate, Scenes, Cameras, Energy), rooms at the bottom or rooms at the top. Lights as tiles or one per row; for single boxes also two per row. The light window slides up from the bottom.

On phones the boxes have thin frames, which leaves more room for lights and buttons. Boxes can also be frameless: no boxes are drawn and titles become small labels.

In the Lights category swipe the room strip on top to move between rooms; **All** shows every light in the home. With brightness on the clock on, swipe the row with the page name and the clock; swiping there does not change the room.

All of these are in the admin panel under **Look → On the phone**. The tablet is not affected.

**Options**

- **Navigation** (Categories at the bottom · Rooms at the bottom · Rooms on top): Navigation on phones.
- **Lights** (As in the box · Tiles · One per row): Lights on phones.
- **Light window from the bottom**: The light and cover windows slide up from the bottom and close when pulled down.
- **Box frames** (Framed · Frameless): Frameless: on phones the boxes are not drawn and titles become small labels; more room for lights (Look → On the phone).
- **On phones and upright tablets too**: Brightness on the clock works on phones and upright tablets too (Look → Top strip).

## Editing

### 11. Admin panel

![Admin panel](guide/en/admin.webp)

**Lemur Home Dashboard** in the sidebar (only admins see it). Your dashboard is on the left, four categories on the right: **Add**, **Look**, **Energy**, **Settings**. Tap a row and its content opens in place.

To change something on the dashboard, **tap it**: a tile, a box or a room button on top. Its settings open on the right. To move it, **drag it**.

**Try it** on top runs the dashboard like the real one: move between rooms, tap a light, hold it to open its popup. What you tap also runs at home; to try it on the screen only, turn off **Really run the devices** on top. **Back to editing** takes you back.

There is no Save button: every change is saved at once and open tablets refresh by themselves. **Undo** and **redo** are at the top right; Ctrl+Z works too.

If you cannot find something, type it in the box on top: "clock", "colour", "backup"... The **i** in the corner of every setting shows what it does with a small sample of the dashboard.

**Options**

- **Preview** (Tablet 16:10 · Tablet 4:3 · Wide 16:9 · Portrait · Phone · Wall · Custom · This screen): The preview screen. Wall is a layout of its own for small screens on the wall (such as the Shelly Wall Display): pick the devices, show 1, 2, 4 or 6 big buttons per page, and its own dashboard appears in the sidebar. Portrait is drawn in the phone layout, like a real upright tablet. **Custom**: type your device resolution and the preview uses that ratio; on tablets the resolution as is (e.g. 2560 × 1600), on phones the width the browser sees (e.g. 412 × 915). This browser remembers it.
- **Editing** (Tablet · Phone): With Phone selected in the preview, changes go to phones only.
- **Undo**: Every change can be undone: the arrow at the top right, the notice after a change, or Ctrl+Z.
- **Star**: If you like the dashboard, opens the project's GitHub page; no reminders or counting.
- **Recommended**: Opens the recommended products window.

### 12. More than one tablet

![More than one tablet](guide/en/profiles.webp)

The tablet in the kitchen can look different from the one in the living room. Start with **Settings → More than one tablet → New tablet layout…**; then pick the layout to change from the selector above the dashboard.

**Copy main layout** makes independent rooms and a phone layout. With **Use main layout**, rooms and boxes change together with the main dashboard; tap **Make layout separate** to separate them.

**Create a dashboard for this tablet** adds the layout to the Home Assistant sidebar as its own dashboard; open that one on the tablet. In the same row you can remove a difference and go back to the main value.

The layout is chosen by the `profile:` field in the strategy configuration of the dashboard. A new layout can reuse the ID of a deleted one if it has the same name; dashboards linked to the old ID then show the new layout.

**Options**

- **New tablet layout…** (Copy main layout · Use main layout): Choose the layout for the new profile.
- **Create a dashboard for this tablet**: Open the profile from the Home Assistant sidebar.

### 13. Rooms

![Rooms](guide/en/tabs.webp)

Every button in the top strip is a room. **Add → Add a room** lists the rooms in your home; tap one and it comes with its devices. To change the order, drag a room button on the dashboard; **Add → Order of rooms** does the same.

Tap a room button in the panel to open the settings of that room: its name, icon, what its button shows, its background and its columns.

A room linked to a Home Assistant area uses that area for the effect screen and for brightness on the clock.

**Options**

- **Room name**: The name on the room button.
- **Icon**: The room button's icon.
- **Area**: The Home Assistant area of the room: the effect screen and brightness on the clock use it.
- **Drawing of the button**: The drawing in the top bar when room buttons are live; found from the name, changed here.
- **Temperature sensor**: Temperature sensor shown as a small badge in the top right corner of the room button (e.g. 24.8°). Do not show hides the value.
- **Humidity sensor**: Humidity sensor shown next to the temperature on the room button (e.g. 48%). On phones only the temperature is shown to save space.
- **Presence sensor**: Presence or motion sensor that shows a soft, slowly breathing glow behind the room button’s icon when presence is detected. Sensors in this area are listed first; sensors from other areas can also be selected.
- **Room background** (General): A background for this room only: a colour or an effect. **Same as the dashboard** uses the one from Look → Background. A phone-only background wins on phones.
- **Refill from area**: Rebuilds the room from the devices of the chosen area.
- **Layout** (Columns · Free grid): In the free grid a box moves by its ⠿ handle and resizes from its lower right corner; the others make room. Back in Columns the old layout is still there.
- **Fit the screen** (Fit the screen · Scrollable): (Free grid) Fit the screen: the layout fills the screen, no scrolling; pick 8 to 20 rows. Scrollable: fixed row height, the page grows downwards.
- **Fill gaps**: (Free grid) Boxes grow right and down to close empty cells.
- **Reset portrait layout**: (Free grid) On a portrait screen the layout drops to 6 columns by itself; change it there and that screen gets its own layout. This button removes it and derives it from the wide layout again.
- **Columns**: 1 to 6 columns; − and + remove or add the last column, drag the lines in the preview for widths. An empty column is not drawn on the dashboard; while editing, **Remove this column** inside it removes it, even in the middle, and the other columns stay.
- **Tablet layout** (Tablet layout · Equal): Ready column ratios; Tablet layout only with 3 columns.
- **Split a column**: Splits a column into 2-3 columns of its own.
- **Room** (Empty room · Rooms in your home · Cameras page · Energy page): A new room or a ready page.
- **Remove the room**: Removes the room from the dashboard (asks first, can be undone).

### 14. Set up the dashboard

![Set up the dashboard](guide/en/autosetup.webp)

**Start** at the top of the **Add** category, or **Settings → Backup → Set up from scratch**, asks in three steps: which rooms and devices to bring, how it should look, and how it works on the phone.

The preview on the left is a made-up home; when you finish, the dashboard is built with your own rooms and devices. If you do not like it, undo it; your settings stay.

**Options**

- **Rooms**: Every room you pick becomes a button in the top strip.
- **Home**: A summary of the whole home: lights, scenes and climate from each room.
- **Other**: The page for rooms you did not pick and devices without an area.
- **What to include** (Lights · Scenes · Climate · Vacuum · Media · Cameras · Energy): Which boxes the rooms get; with Energy selected, an Energy page comes at the end.
- **Look** (Tiles · Slider bars · Bars on phones): How lights look.
- **Climate, vacuum and value cards** (Halo · Simple): Climate and vacuum cards.
- **Holding a light** (Light window · HA dialog · Effect screen): The window a long press on a light tile opens.
- **Phone** (Categories at the bottom · Rooms at the bottom · Rooms on top): Navigation on phones (shown when the preview is switched to Phone).
- **Light window** (From the bottom · In the middle): The light window on phones.
- **Background**: Background; if you pick none the current one stays.
- **Light effects** (Effects on · Effects hidden): The Effects button (when Light Effect Card is installed).
- **Apply**: Replaces the current rooms; settings stay and undo brings them back.

### 15. Adding devices

![Adding devices](guide/en/add.webp)

**Add → Add a device**: pick the kind first (lights, plugs, climate, temperature...), then open the room. Drag a device to where you want it on the dashboard; a dashed tile shows its place. If you do not want to drag, tap the device and then tap its place. To put it in another room, wait a moment over that room's button while dragging.

What you add or move takes the shape of the box it enters: a tile among lights, a button among scenes, a card among climate devices. Items on the dashboard can be dragged between boxes too. Tap a tile and pull the round handle at its corner to resize it; sizes snap to the grid.

To add several to one box, tap that box on the dashboard first, then **Add a device**: what you tap lines up at the end of that box. Devices already on the dashboard are marked **On board**; you can still add them to another box.

If you do not remember the name, turn the device on or off at home: it shows up on top under **Changed just now**. The search takes a name, room, kind or brand (e.g. "lounge light"). A device with many parts is one row; its parts open below it.

**Add a card** has the dashboard's own cards (the feeding card too), a small heading and Home Assistant cards; energy cards are under **Add an energy card**. **Add a box** opens a new frame.

**Options**

- **Kinds of devices** (Lights · Plugs, switches · Covers · Climate · Temperature · Doors, motion · Scenarios · TV, music · Vacuum · Cameras · Energy · Other): The tiles on top; the number in the corner is how many devices there are. Energy: home and room power, today's usage, costs.
- **Add**: Pick from the devices in your home; drag it, or tap it and show its place.
- **Ready-made card**: The cards in the Add a card list: the dashboard's own, Home Assistant cards and installed custom cards.
- **Pet**: A feeding card.
- **Energy card**: An energy card or an energy value that fits the box; the menu has previews.
- **Subtitle**: A small heading inside the box.
- **Empty tile** (Empty tile · Empty button): A placeholder tile or button; tap it afterwards to give it an action.

### 16. Settings of a tile

![Settings of a tile](guide/en/item.webp)

Tap a tile, a button or a card on the dashboard: its settings open on the right. **Name and icon**, **Size**, **When tapped**, **Shape**, **Drawing**, **Color**... Every change is saved at once and shows on the left.

On tap or on hold: device window, turn on / off, run a service, open a card in a window, or nothing.

Settings for one kind only, such as the drawing of a cover or how often a camera refreshes, are here too. **Remove from the dashboard** is at the bottom and can be undone.

**Options**

- **Name**: The name shown on the dashboard; templates allowed.
- **Icon**: From the dashboard's icon set or an mdi:... name.
- **Icon when on** (Icon when on · Icon when off): Separate icons for on and off on value items.
- **Look** (Tile · Button · Row · Halo): How the item is drawn; the choices depend on its type.
- **Tile drawing** (Same as dashboard · Plain · Live icon · Scene): The drawing of this tile can differ from the dashboard. **Scene** and **Room** are found automatically and can be picked from a list. Air conditioners, radiators, vacuums and media players also become tiles with **Look: Tile**.
- **Do not count for the room button**: A light you never turn off (such as a TV sync box) does not make the room button look lit; shown when room buttons are set to "Rooms with a light on".
- **On tap** (More info · Toggle · Call a service · Open a card in a window · Nothing · Advanced (YAML)): What a tap does.
- **On hold**: What a long press does; same choices.
- **Ask before running**: Asks "run it?" first; the question can be written.

### 17. Energy page

![Energy page](guide/en/energy-settings.webp)

The **Energy** category of the admin panel: Summary, Devices, Categories, Home meter, Solar and battery, Price and tariff, Bills, Tips, Import, Look and data. **Summary** shows where each part stands today; tap a row to open that part.

**Devices:** grouped by room or category with each group's total; search and filters on top. Every row has a status label: Measured, Learning, Learned, Ready table, Estimated or Check. The room comes from the area set for the device in Home Assistant.

**Add lights** lists untracked lights by room to add in one go; **Add measuring devices** brings in devices that measure power; **Other device** is added by hand. Tap a device and the editor opens on the right: **What is it?**, **Where does its power come from?** and **Values**. Every device that does not measure gets a power and an energy sensor in Home Assistant; cards show it with "~". Its real values are measured once with a plug using **Learn** (next step).

**Shared plug:** if one plug feeds several devices, tick them under **Devices on this plug** in the plug's settings. Their power is taken off the plug's, the rest becomes its own row; nothing is counted twice.

**Categories:** name, colour, order and the devices in it; each gets a total power and kWh sensor and is added to Home Assistant's Energy settings by itself. **Home meter:** a device measuring the whole home (like a Shelly Pro EM) is found by itself; the home shows the measured value and the untracked share needs no bills. **Solar and battery:** only what you turn on shows its settings; when the grid is down and the home runs on the battery, the flow card shows the outage.

**Price and tariff** in three steps: the tariff on your bill, what 1 kWh costs, and how the year is going (this year's total, the year end at this rate, the day you cross the yearly limit, the day the last-resort price starts). It works without bills: the year's total comes from Home Assistant's records; with less than 2 weeks of records there is no year-end estimate. **Bills** make it exact. **Import** shows virtual devices and groups set up with another add-on, then brings them in when you confirm.

**Options**

- **Which tariff is on your bill?** (Tiered · Time of use · Last resort · Not sure · Fixed price): Tiered: cheaper up to an average 8 kWh a day, dearer above. Time of use: day 06-17, peak 17-22, night 22-06. Last resort: if you passed the yearly limit. Not sure: the unit price comes from the last bill. Fixed price: every kWh the same.
- **Fill in official prices**: For tiered and time of use, enters the EPDK tariff of 4 April 2026 with taxes. Update it when the tariff changes.
- **More exact (optional)**: kWh from 1 January to the end of the last bill and last year's total; empty uses Home Assistant's records.
- **Limit (kWh/year)** (By year · Manual): Under More exact. By year 3,000 kWh (EPDK decision of 30 October 2026). Once crossed, the last-resort price applies from the 1st of the third month after, until the year end. Manual: for a business or a different limit.
- **Add bill**: Period start and end, kWh and the total amount.
- **Filters** (All · Lights · Measured · Estimated · To check · No room): Narrows the device list. No room: devices left out of room totals.
- **Add lights**: Untracked lights by room; those with a ready table come with measured values.
- **Add measuring devices**: Devices that measure power but are not added yet; their energy sensor too if found.
- **Where does its power come from?** (Measures itself · Light: by brightness · By state · On / off · Always the same · Yearly label · By cycles): How the device's power is worked out; methods that fit the device are listed, the recommended one marked. Example: a 2-60 W light at 30% is 19.4 W; a 250 kWh/year fridge averages 28.5 W.
- **Category**: The device's category; a new one can be made from here.
- **Devices on this plug**: The other tracked devices on a shared plug. Naming the rest is optional; empty uses the plug's name.
- **LED strip**: In a light's editor: length and adapter power. A new length scales the table, never above the adapter power.
- **Use as home meter**: Power, imported and exported kWh and voltage from the same device. It is added to the Energy settings as the grid source; an existing grid meter there is left alone.
- **I have solar**: Production and grid sensors; production is added to the Energy settings as a solar source.
- **I have a battery**: Battery sensors; works without solar too.
- **One sensor** (One sensor · Import and export apart · None): Grid metering: one plus/minus sensor, or import and export apart.
- **Reversed sign**: If the battery sensor shows charging as minus.
- **Left on for long**: Tip: a device drawing more than this for longer than this (default 300 W, 3 hours).
- **Dot on the button**: A small dot on the Energy page button while there are tips (off by default).
- **Bring back hidden tips**: Brings back the tips you hid with a long press.
- **Sync with the Energy settings**: Look and data: devices, categories and solar also show on Home Assistant's Energy dashboard.
- **Total home power** (Sum of categories): Look and data: the total power Halo shows.
- **Standby power** (Lowest of the last 24 hours): Look and data: the standby card's power.
- **Halo colour limits (W)**: Look and data: Halo's green, yellow and orange limits (default 300 / 800 / 1800 W).
- **Watts on light tiles** (Off · When on · Always): Look and data: live watts on tiles of lights and plugs that measure power or have an estimate.
- **Mark estimated values**: Look and data: estimated watts with "~" in purple.
- **Not measured tile**: Look and data: the share not measured as a category tile.

### 18. Learn

![Learn](guide/en/learn.webp)

A smart device that does not measure power is taught its real values once with a plug that does (or a 1PM-type relay); then the plug moves on. Energy → Devices → device → **Learn**.

Three checks first: pick the plug, tick **Only this device is on the plug** and press **Try**. The device turns on and off once and the plug's reading must change. The missing step is written next to the button.

For a light the shared pool is checked first. Otherwise standby, a short colour probe, then every white tone and colour at 8 brightness steps each are measured; then the light's effects (can be skipped). It runs inside Home Assistant in the background. It can be paused, stops if the light is changed from elsewhere, and puts the light back at the end.

For consistency only readings after a command count; if the lamp did not take the colour and brightness, the command is sent again. If the plug drops out, the steps just before it are measured again, and so are odd cells (the same value in a row, power falling as brightness rises). Low power the plug cannot read is not written as 0 W but worked out from the row; unreadable standby counts as 0.4 W for a light on the network.

When it is done, check the result and **Save**; one tap applies it to other lights of the same model. If Home Assistant restarts, an unfinished learn goes on from its step, and a finished but unsaved result is kept.

Devices with states, like a TV or AC, collect an average per state while you use them. Always-on devices like a fridge take the plug's average over days; **Finish and save** makes the device Fixed at that wattage. At most 3 lights learn at once and a plug measures one device. You can send your measurement to the shared pool: it is checked automatically (0 W cells, a stuck or slow plug, low powers the plug could not read); if the model is in the pool and yours agrees it joins by itself, a model's first measurement waits for approval.

**Options**

- **Measuring plug**: A plug or relay that measures power; how often it sends a new value is shown (it sets the duration).
- **Only this device is on the plug**: Anything else on the plug makes the measurement wrong.
- **Try**: Turns the device on and off once; the plug's reading must change.
- **Start measuring**: Starts the full measurement; the number of steps and rough time are shown first.
- **Skip effects**: Measured effects are kept, the rest use the average.
- **Go on from where it stopped** (Go on from where it stopped · Start over): For a stopped or failed measurement: go on keeping the measured steps, or start over.
- **Measured again**: In the result: how many cells were measured again.
- **Below the plug**: In the result: how many cells were below what the plug can read; they are worked out from the row.
- **LED strip**: For a strip, length and adapter power; the table is scaled to the length, never above the adapter power.
- **Save and learn**: Starts learning right away when adding a new device.

### 19. Cards and values

![Cards and values](guide/en/cards.webp)

Values such as sensors, timers and counters, and any card can go into a box (**Add → Add a card**).

Value tiles show an icon, value and name; a running timer counts down. Choose from the dashboard's own cards, Home Assistant cards or installed custom cards; the search on top looks through them all.

**Options**

- **Ready-made card** (Halo cards · Home Assistant cards · Installed custom cards · Write YAML): The card picker.
- **Visual** (Visual · YAML): The chosen card opens with its visual editor and live preview; or YAML.
- **Height** (Auto · 1 · 1.5 · 2): Height of card and Halo items (rows).
- **Open a card in a window**: Given to a button, the card opens in the dashboard's window like the light window.
- **Second line** (State · Last changed · Attribute · Text or template): The second line of a value item.
- **Name on top, value below**: On value items, name on top and value below.
- **Halo**: Shows a numeric value as a Halo sensor card.
- **Colour by value**: 4 limits, 5 colours: frame, value and icon colour by value.
- **Colour by state**: Maps an entity's state to a colour; works with text values too.

### 20. Boxes and columns

![Boxes and columns](guide/en/sections.webp)

A box is the frame that holds devices. Anything can go into any box; every item looks right for its kind.

Drag a box by its handle to another column; drag a tile itself to sort it or move it to another box. Drag the line between columns to change their width.

Tap a box to open its settings: title, the order of its contents, tiles or bars, how many side by side, its place on the dashboard, spacing and arrangement.

**Options**

- **Title**: The box's title; can be empty.
- **Column**: The column the box sits in.
- **Fill** (Fit content · Fill the box): Whether buttons and tiles spread over the box's height.
- **Alignment** (Top · Middle · Spread evenly): Where content sits when it is shorter than the box.
- **Spacing** (Auto · 0 · 6 · 12 · 18 · 24): Space between items (pixels).
- **Delete box**: Deletes the box (asks first, can be undone).

### 21. Icon picker

![Icon picker](guide/en/icons.webp)

The button next to icon fields. Pick from the dashboard's colour icon set; icons that fit the thing come first, and search understands Turkish words too.

★ marks drawings made for this dashboard. With Light Effect Card installed its effect icons can be picked too.

You can also type an `mdi:...` name directly.

**Options**

- **Suggested**: Icons that fit the thing come first.
- **All icons**: The whole set; search understands Turkish words too.
- **Effect icons**: Light Effect Card's effect icons when it is installed.

### 22. Look

![Look](guide/en/style.webp)

The **Look** category holds how the dashboard looks. A small version of the dashboard stands above the choices; tap one and your dashboard changes at once, undo it if you do not like it.

**Drawing:** tiles become a plain icon, a live icon or a small scene lit by the device. Scenario buttons, room buttons and energy cards can be made live on their own. The drawing is found from the icon, name and model of the device; if it is wrong, tap the tile and change it.

**Whole dashboard:** background (30 effect colours, dark, black, any colour or your own picture), top strip, climate cards, theme. **Popup and phone:** the window that opens when you hold a light, and how the phone looks.

To try things in a made-up home first, use **Try it in a sample home** at the bottom.

**Options**

- **My home** (My home · Example home): Preview your own dashboard or the example home.
- **Tile drawing** (Plain · Live icon · Scene on large tiles · Scene on every tile): How the inside of tiles is drawn; it can also be set for one box or one tile.
- **Scene shape** (Coming alive · Full tile): Coming alive shows only the device while it is off; Full tile always shows the scene.
- **Scenario buttons** (Plain · Alive when pressed · Last scenario stays alive): A scenario button comes alive briefly when pressed, or the last scenario stays alive until another one runs.
- **Room buttons** (Plain · Selected room comes alive · Rooms with a light on): The drawing of the room in the top bar: the selected room, or every room with a light on, comes alive.
- **Energy cards** (Standard · Live): A drawing of the device instead of the icon on energy cards; whatever draws power lights up.
- **Tiles** (Tiles · Sliders): Lights on the tablet.
- **Climate, vacuum and value cards** (Halo · Simple · Live): Climate and vacuum cards on the tablet. Live: the device itself comes alive on the left; media players, appliance tracking and values with the Halo look become cards in the same style.
- **Holding a light** (Light window · HA dialog · Effect screen): The window a long press on a light opens; try it in the preview.
- **Navigation** (Categories at the bottom · Rooms at the bottom · Rooms on top): Navigation, lights and light window on phones.
- **Background** (Effect · Dark · Black · Colour · Image): The dashboard background.
- **Effect**: 30 effect colours: Meditation (default), Aurora, Fire, Sunset, Ocean and more.
- **Image**: A picture in HA's www folder (/local/background.jpg) or a web address.
- **Light effects**: Shows or hides the Effects button; explains the card if it is not installed.

### 23. A layout for the phone

![A layout for the phone](guide/en/phone-layout.webp)

Switch to **Phone** above the dashboard: the dashboard becomes a phone and changes go to phones only; the tablet stays the same.

Navigation, lights, box frames, light popup, icon style, climate cards and background are under **Look → On the phone**.

Tap a box on the phone to open how that box looks there: whether it shows, how it stands, which items come, collapsible groups. The name, place and devices of a box are shared with the tablet. **Make the phone match the tablet** removes everything phone-only.

**Options**

- **Shown on phones** (Shown on phones · Hidden on phones): Show or hide a box on phones.
- **Look on phones** (Same as tablet · Tiles · One per row · Two per row): A tile box's look on phones. **One per row:** one light per row. **Two per row:** two sliders side by side (tap on/off, slide for brightness).
- **Tiles per row on phones** (Auto · 2 · 3 · 4 · 5): Tiles per row on phones.
- **Box frames** (Framed · Frameless): With Frameless no boxes are drawn on phones and titles become small labels.
- **Items shown on phones**: Hide single items on phones; drag them in the preview to reorder.
- **Collapsible groups** (Add collapsible group): Tap the box → **Add collapsible group**, give it a name and icon, tick the items to put in it. They gather in one row at the end of the box; the row says how many items and how many are on (e.g. 12 items · 3 on) and opens on tap.
- **Name on phones** (Name on phones · Icon on phones · Room button on phones): Tap a room button on the phone: hide it or give it a phone-only name and icon. The order on phones changes under **Add → Order of rooms**.
- **Icon style** (Icon style · Climate and vacuum cards · Background): A separate style for phones (Look → On the phone).
- **Back to tablet**: Returns one setting to the tablet's.
- **Make the phone match the tablet**: Removes everything phone-only; asks first.

## More

### 24. Settings and the top strip

![Settings and the top strip](guide/en/settings.webp)

The **Settings** category: screen and language, summer and winter, more than one tablet, wall switches, updates, backup, recommended products, help. It applies to all tablets in the home.

**Clock area (Look → Top strip):** the clock, date and weather are turned on and off on their own. Pick a Home Assistant source for the weather. Brightness on the clock works even with the clock turned off.

**Light popup (Look → Light popup):** change the ready white tones and ready colours of the window here. For a white tone type the Kelvin value (1500 - 9000, up to 6 buttons). For a ready colour, tap it to change it or use plus to add one (up to 12).

**Brightness on the clock:** swipe the clock area left or right and all lights that are on in the room change together; all the way left turns them off, and swiping while all are off turns the last ones back on. On phones and upright tablets the row with the page name and the clock is swiped.

New versions are installed from the **Update** row. **Backup** downloads everything in one file; **Help → Report a problem** opens a GitHub issue.

**Options**

- **Version and updates**: Installed version, What's new and updates; download a new version and restart HA from here.
- **Language** (Automatic · Türkçe · English): The dashboard's language.
- **Season** (Automatic · Summer · Winter): Air conditioners in summer, radiators in winter. Automatic: May to September is summer.
- **Recommended products** (Show · Hide): Shows or hides the Recommended button above the dashboard.
- **Icon style** (Automatic · Colourful · Flat · Single colour): How icons are coloured.
- **On this screen** (Shared setting · Live icons at most · Plain): Only for this device: lighter drawing on a weak tablet. On a slow screen the dashboard switches to the lighter drawing by itself.
- **Light colour on lights**: In Single colour, a light that is on keeps its own colour.
- **Align room buttons to a column**: Room buttons end at the chosen column's right edge and share the space evenly.
- **Room button size**: Width and height of room buttons (default 235 × 155).
- **Clock**: Shows or hides the clock in the clock area. On by default.
- **Date**: Shows the day and date in the clock area, independently of the clock.
- **Weather**: Shows current conditions and temperature from the chosen weather source, independently of the clock and date.
- **Weather source**: A Home Assistant weather entity. No forecast requests or additional service calls are made.
- **Brightness on the clock**: Swiping the clock area changes the brightness of every light that is on in the room.
- **Look** (Hidden · Box): Hidden: only the clock shows, it appears while swiping. Box: a box like the room buttons.
- **On phones and upright tablets too**: On phones and upright tablets the clock row is swiped; turn it off and that row cannot be swiped.
- **Icon**: A bulb icon on the left.
- **Brightness indicator** (While swiping · Always): The brightness indicator shows only while swiping, or always while a light is on.
- **Home Assistant theme**: The HA theme used by pop-up windows.
- **Hide the top bar** (Don't hide · Phone and tablet · Everywhere): Hides HA's top bar on this dashboard (Full screen on a tablet).
- **Hide the sidebar** (Don't hide · Phone and tablet · Everywhere): Hides HA's sidebar on this dashboard; swipe from the edge to open it.
- **Dashboard scale**: Design width and reference height; the dashboard scales to the screen with it.
- **Report a problem**: Opens a GitHub issue with version and device details; no room, device or person names are added.
- **Download backup** (Download backup · Restore a backup): Rooms, boxes, settings and pets in one file; restoring asks first.

### 25. Full screen on a tablet

![Full screen on a tablet](guide/en/kiosk.webp)

**Hide the top bar** and **Hide the sidebar** under **Settings → Screen and language** turn off the Home Assistant header and sidebar on this dashboard only. The tablet on the wall becomes a full-screen dashboard.

Both have three options: **Don't hide**, **Phone and tablet** (still shown on a computer) or **Everywhere**.

On a computer the hidden sidebar opens when the mouse reaches the left edge of the screen. On phones and tablets swipe right from the left edge: on iPhone and iPad the Home Assistant app does this, on Android (HA app, Fully Kiosk, browser) the dashboard does. Android's back gesture uses the very edge, so start the swipe a little further in. Tap outside the menu to hide it again.

With the top bar hidden, on iPhone the dashboard starts below the clock and battery strip; on iPad the strip on top takes the dashboard's background colour.

**Options**

- **Hide the top bar** (Don't hide · Phone and tablet · Everywhere): HA's top bar.
- **Hide the sidebar** (Don't hide · Phone and tablet · Everywhere): HA's sidebar; when hidden, swipe from the edge to open it.

### 26. Fine settings

![Fine settings](guide/en/advanced.webp)

**Only show when:** the item shows while a chosen entity is in a given state. **Colour by value** and **Colour by state:** colour from a number or a state.

**Second line** and **templates:** the name and second line accept Home Assistant templates. **Ask before running:** the button asks first.

**Backup control:** the second copy of a lamp that shows up twice; if the lamp does not answer, the command goes through the backup. **Wall switches:** bind a signal-only relay to a lamp.

**Options**

- **Size** (1×1 · 2×1 · 1×2 · 2×2 · Full row): How much of the grid a tile takes.
- **Icon size** (Auto · Small · Medium · Large): Icon and text size.
- **Colours** (Icon · When on · Background): Icon colour, colour when on and background tint.
- **Only show when** (equals · is one of · is none of): The item shows only while the entity is in that state; otherwise no gap is left.
- **Second line**: The name and second line accept Home Assistant templates ({{ }}).
- **Backup control**: The second copy of a lamp that shows up twice; if it does not answer the command goes there and an orange dot appears.
- **Wall switches** (Brightness % · Kelvin): A signal-only relay is bound to a lamp; brightness and kelvin can be set for turning on (Look → Top strip).

### 27. Recommended products

![Recommended products](guide/en/picks.webp)

The **Recommended products** button above the dashboard or **Settings → Recommended products**: products the developer uses at home and has tried with the dashboard. A **Promoted** label sits under the title.

Categories, search, connection type (Wi-Fi, Zigbee, Matter…) and a **Measurement ready** filter. Every card says what the product does, its connection types and whether the dashboard already knows its power.

Store buttons are affiliate links; the price does not change. On phones and tablets the product opens in the store's app. On a computer Amazon opens directly; a Hepsiburada link goes to your phone as a notification through the Home Assistant app. Without the app, a code to scan with the phone and **Open on this computer** show up.

The list updates from GitHub; new products need no dashboard update. If you do not want it: Settings → Recommended products: Hide.

**Options**

- **Category** (All · Lights · Plugs and relays · Switches and panels · Remotes · Sensors · Climate · Network and hubs · Other): Product categories.
- **Measurement ready**: Only products whose power the dashboard already knows: a measured table or a device that measures itself.
- **Power on the dashboard** (Measured table ready · Measures itself · Being measured · No measuring needed): On the card: how the dashboard knows the product's power.
- **Send to my phone**: On a computer, sends the Hepsiburada link to your phone as a notification; with several phones it asks the first time.
- **Recommended products** (Show · Hide): Settings → Recommended products: shows or hides the button above the dashboard.

### 28. Tips

![Tips](guide/en/tips.webp)

If something goes wrong, **Undo** (Ctrl+Z). **Settings → Backup → Back to automatic layout** rebuilds everything.

If you choose "take control" for this dashboard in HA's own editor, it leaves this panel; always edit here.

This guide is always under **Settings → Help**.

**Options**

- **Undo**: Takes back the last changes.
- **Back to automatic layout**: Removes all rooms and boxes and rebuilds the dashboard from the areas of your home; settings stay.
- **What's new**: Shows once after an update; open it again from Settings → Version.
- **Guide**: This guide.
