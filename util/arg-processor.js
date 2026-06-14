const commandLineArgs = require('command-line-args')
const commandLineUsage = require('command-line-usage')

const options = [
  {
    name: 'help',
    type: Boolean,
    description: 'Print this usage guide.'
  }
  // The old `server` option is gone: games are joined peer-to-peer by
  // gamecode over WebRTC, with no central server to point at.
]

const args = commandLineArgs(options)

const sections = [
  {
    header: 'Ant Party',
    content: 'Joins an Ant Party host peer-to-peer by gamecode to play games.'
  },
  {
    header: 'Options',
    optionList: options
  }
]

if (args.help) {
  console.log(commandLineUsage(sections))
  process.exit()
}

// Override defaults with any user specified args
module.exports = args
