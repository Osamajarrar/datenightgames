# How to publish Date Night Games (read before every publish)

1. Edit src/shell.html or src/games/<id>.js.
2. Run: python3 -I /mnt/project-files/site/build.py
3. publish_files on slug d67de3fe-4942-4a71-806e-bdd7e2757830 with exactly ONE file:
   {as: "index.html", path: "/mnt/project-files/site/index.html"}, mode "replace".
4. After publishing, list_files must show index.html ONLY.

Never publish games/*.js or any second file. Basima's iPhone (iOS 18) cannot load an
artifact's extra files and shows "This browser isn't supported. Update iOS".

## GitHub Pages (main home): https://osamajarrar.github.io/datenightgames/
After building, copy index.html, build.py and src/ into a clone of Osamajarrar/datenightgames
(main branch root) and push. Pages redeploys in about a minute. src/relay.js is the room
layer used outside Claude (public MQTT brokers); inside the artifact Claude's room API is used.
