[![Commitizen friendly](https://img.shields.io/badge/commitizen-friendly-brightgreen.svg)](http://commitizen.github.io/cz-cli/)

# Ant Party Client

Used to play Ant Party. The CLI joins a browser-based host peer-to-peer over
WebRTC (via [Trystero](https://github.com/dmotz/trystero)) using a gamecode.
There is no server URL to configure any more: the host runs in a browser tab
and you connect to it by entering its gamecode.

## usage

```
npx ant-party
```

You will be prompted for a gamecode (shown by the browser host) and your name.

## contributing

Hopefully this project can remain [Commitizen friendly](http://commitizen.github.io/cz-cli/).

In short, to commit, run:

```bash
npx git-cz
```