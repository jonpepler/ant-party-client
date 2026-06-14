// Transport adapter: presents a socket.io-like surface (.on / .emit / .id)
// on top of Trystero WebRTC over node-datachannel.
//
// Trystero is ESM-only and this CLI is CommonJS, so all ESM modules are
// pulled in via dynamic import() inside connect(). Requiring this file does
// NOT trigger any import, so it is safe to load in a CommonJS context.

const { APP_ID, roomId, ACTIONS } = require('./protocol')

class Transport {
  constructor () {
    // Logical event listeners registered by the components, keyed by the
    // socket.io-style event name they already use.
    this.handlers = {}

    // Trystero senders, populated once the room is joined.
    this.senders = {}

    // The host peer we target our sends at (first peer to join the room).
    this.hostPeerId = null

    // A stable local id, set to Trystero's selfId once connected.
    this.id = null

    // Buffer of outbound emits made before the room/host was ready.
    this.outbox = []
  }

  on (event, cb) {
    this.handlers[event] = cb
    return this
  }

  fire (event, payload) {
    if (this.handlers[event]) this.handlers[event](payload)
  }

  emit (event, data) {
    switch (event) {
      case 'joinGame':
        return this.send(ACTIONS.JOIN, data)
      case 'antFileUpdate':
        return this.send(ACTIONS.ANT_FILE, data)
      case 'antSpawnRequest':
        return this.send(ACTIONS.SPAWN, data || {})
      default:
        // Unknown logical event; ignore to stay socket.io-compatible.
    }
  }

  // Send a Trystero action to the host. If the host or sender is not ready
  // yet, buffer the call and flush once it is.
  send (action, data) {
    const sender = this.senders[action]
    if (sender && this.hostPeerId) {
      sender(data, this.hostPeerId)
    } else {
      this.outbox.push({ action, data })
    }
  }

  flushOutbox () {
    if (!this.hostPeerId) return
    const pending = this.outbox
    this.outbox = []
    pending.forEach(({ action, data }) => this.send(action, data))
  }

  // Join the Trystero room for the given gamecode and wire up actions.
  async connect (gamecode) {
    // node-datachannel/polyfill provides a browser-style RTCPeerConnection
    // for Node, which Trystero needs to drive WebRTC.
    const polyfill = await import('node-datachannel/polyfill')
    const { joinRoom, selfId } = await import('trystero')

    const RTCPeerConnection = polyfill.RTCPeerConnection || polyfill.default.RTCPeerConnection

    this.id = selfId

    const room = joinRoom(
      { appId: APP_ID, rtcPolyfill: RTCPeerConnection },
      roomId(gamecode)
    )
    this.room = room

    // Set up bidirectional action channels.
    const [sendJoin] = room.makeAction(ACTIONS.JOIN)
    const [sendAntFile] = room.makeAction(ACTIONS.ANT_FILE)
    const [sendSpawn] = room.makeAction(ACTIONS.SPAWN)
    const [, onJoinResult] = room.makeAction(ACTIONS.JOIN_RESULT)
    const [, onFileResult] = room.makeAction(ACTIONS.FILE_RESULT)
    const [, onGameStart] = room.makeAction(ACTIONS.GAME_START)
    const [, onMapData] = room.makeAction(ACTIONS.MAP_DATA)

    this.senders = {
      [ACTIONS.JOIN]: sendJoin,
      [ACTIONS.ANT_FILE]: sendAntFile,
      [ACTIONS.SPAWN]: sendSpawn
    }

    // Map inbound host actions back onto the socket.io-style events the
    // components already listen for. Payload shapes are preserved.
    onJoinResult(data => this.fire('joinGame', data))
    onFileResult(data => this.fire('antFileUpdate', data))
    onGameStart(data => this.fire('gameStart', data))
    onMapData(data => this.fire('mapData', data))

    // The first peer to join is the host; target it and flush any queued
    // sends (e.g. the JOIN request emitted before the peer connected).
    room.onPeerJoin(peerId => {
      if (!this.hostPeerId) {
        this.hostPeerId = peerId
        this.flushOutbox()
      }
    })

    return this
  }
}

module.exports = Transport
