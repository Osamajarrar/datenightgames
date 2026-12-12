# Date Night Games

Little two-player games for phones: Color Stack Duel, Ship Hunt, Four in a Row, Guess the Word.

Play: https://osamajarrar.github.io/datenightgames/

- `index.html` is BUILT, one self-contained file. Don't edit it by hand.
- Edit `src/shell.html` or `src/games/<id>.js`, then run `python3 -I build.py`.
- Two-player rooms: on GitHub Pages, `src/relay.js` syncs phones through free public MQTT
  brokers (broker.emqx.io and broker.hivemq.com, both at once). Inside the Claude artifact the
  same page uses Claude's room API instead. Room data (names, moves) is not private.
