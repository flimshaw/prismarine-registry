const loader = require('./loader')

/**
 * Create a prismarine-registry instance for the specified Minecraft version.
 * @param {string} version - The Minecraft version (e.g., '1.18', 'bedrock_1.19.50')
 * @param {object} [options] - Optional configuration
 * @param {boolean} [options.unknownBlockFallback=false] - If true, return a fallback block instead of throwing when encountering unknown block types
 * @param {string} [options.unknownBlockFallbackName='stone'] - The name of the block to use as fallback for unknown blocks
 * @returns {object} The registry instance
 */
module.exports = (version, options = {}) => {
  const staticData = require('minecraft-data')(version)
  if (!staticData) {
    throw new Error('Do not have data for ' + version)
  }
  const data = loader(staticData)

  // Store options for block handling
  data._options = options

  let registry
  if (version.startsWith('bedrock_')) {
    registry = require('./bedrock')(data, staticData)
  } else {
    registry = require('./pc')(data, staticData)
  }

  return Object.assign(data, registry)
}
