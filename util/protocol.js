// Shared wire protocol between the browser host and the CLI peer.
// Keep these keys and payload shapes identical to the host repo.
// Trystero action keys must be <= 12 bytes, which all of these satisfy.

const APP_ID = 'ant-party'

const roomId = gamecode => `ant-party-${gamecode}`

const ACTIONS = {
  JOIN: 'join', // player -> host: { gamecode, playerName }
  JOIN_RESULT: 'joinRes', // host -> player: { result, playerID, error }
  ANT_FILE: 'antFile', // player -> host: { antFile, antFileVersion }
  FILE_RESULT: 'fileRes', // host -> player: { result, liveAntFileVersion, error }
  SPAWN: 'spawn', // player -> host: {} (request a new ant)
  GAME_START: 'start', // host -> all: { mapData }
  MAP_DATA: 'map' // host -> all: mapData (per tick)
}

module.exports = { APP_ID, roomId, ACTIONS }
