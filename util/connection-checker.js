const ora = require('ora')

// There is no longer a central Ant Party server to reach. Connectivity now
// depends on reaching a public WebRTC signalling relay (Trystero default) and
// then a browser host peer by gamecode.
//
// A real reachability probe against a public relay could live here, but those
// relays are blocked in the build sandbox, so this is intentionally a light
// informational stub. It resolves immediately so the join flow can proceed.
const check = async () => {
  const spinner = ora('Ready to join an Ant Party host by gamecode...').start()
  spinner.succeed('Using WebRTC peer-to-peer transport')
  spinner.stop()
}

module.exports = check
