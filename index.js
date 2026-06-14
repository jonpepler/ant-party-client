#! /usr/bin/env node
const config = require('./util/config-loader')
const connectionCheck = require('./util/connection-checker')
const roomJoiner = require('./util/join-room')

const Transport = require('./util/transport')
const transport = new Transport()

const { render } = require('ink')
const React = require('react')
const importJsx = require('import-jsx')
const del = require('del')
const clear = require('clear')

function startGame (gamecode) {
  clear()
  const Game = importJsx('./game/Game')
  render(React.createElement(Game, {
    config,
    gamecode,
    connection: { socket: transport }
  }))
}

async function setup () {
  // No central server to reach any more; joining is by gamecode over WebRTC.
  await connectionCheck()
  roomJoiner(transport, startGame)
}

const nodeCleanup = require('node-cleanup')
nodeCleanup(() => {
  del.sync([config.antDirectory], { force: true })
})

setup()
