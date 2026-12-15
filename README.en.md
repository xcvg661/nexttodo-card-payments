Payment days show on the calendar and on Next, naming the card, and only once the chosen number of days are left. Keep each credit card's statement day and payment day. Each card is a row, with a bar for how far this payment period has gone. Mark it paid to move it last and stop its reminders. Unpaid cards can be ordered by hand, or by the days left in either direction. A paid card stays last and returns to its manual place next month. It reminds you a chosen number of days before payment, and on the payment day, not on the statement day.

Add a card on the plugin's page, with its name, statement day, payment day and an optional reminder time. Each card is reminded once a month, then moves on to the next month after its payment day.

![Card list](screenshot.jpg)

Settings for reminder time, days ahead, when a card appears on Next, and each card's switches are applied only when you tap Save. Nothing changes until you save.

The web app cannot send notifications; reminders come from the phone and desktop apps. After saving, the reminders already scheduled are replaced.

[简体中文](README.md)

## Development

Built from the [NextTodo plugin template](https://github.com/JunieXD/nexttodo-plugin-template). It needs Node.js 22.12 or later. After `npm install`, `npm run build` makes `dist/plugin.zip`; install it in Settings → Plugins → Add plugin → Install from file. The guide is [Write a plugin](https://juniexd.github.io/NextTodo/en/guide/plugins).
