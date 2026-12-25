# Apps for local businesses

My business website, with three working demos you can try.

**[Open the site](https://ezaanaquil126-maker.github.io/)**

| Demo | What it shows |
| --- | --- |
| [Barber](https://ezaanaquil126-maker.github.io/book.html) | Booking that can't double-book, with a live shop diary |
| [Pizza](https://ezaanaquil126-maker.github.io/order.html) | Ordering that goes to a kitchen screen and updates the customer |
| [Cleaner](https://ezaanaquil126-maker.github.io/quote.html) | Instant quotes, with rates the owner can change |

The shops are made up. Demo data stays in your browser, so a real version would also need a small online database.

I also made [Tellsign](https://github.com/ezaanaquil126-maker/tellsign), which uses the camera and a trained model to check for signs of low haemoglobin.

## Run it

```bash
python3 -m http.server 4174
```

Open http://localhost:4174. There is nothing to install or build. Run the tests with `npm test` (Node 20 or later).

The rules for each demo are in `logic.js`, kept apart from the pages so they can be tested.

## Licence

MIT
