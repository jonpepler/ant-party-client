const homedir = require('os').homedir()

module.exports = {
  // The old `server` URL is obsolete: the CLI no longer connects to a central
  // Ant Party server. Games are joined peer-to-peer by gamecode over WebRTC.
  antDirectory: `${homedir}/.ant-party`,
  antFileName: 'ant.js',
  baseFilePath: __dirname
}
