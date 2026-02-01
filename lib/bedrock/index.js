const buildIndexFromArray = require('../indexer')

module.exports = (data) => {
  function loadItemStates (itemStates) {
    const items = []
    for (const item of itemStates) {
      const name = item.name.replace('minecraft:', '')
      items.push({ ...data.itemsByName[name], name, id: item.runtime_id })
    }
    data.itemsArray = items
    data.items = buildIndexFromArray(data.itemsArray, 'id')
    data.itemsByName = buildIndexFromArray(data.itemsArray, 'name')
  }

  /**
   * Creates a wrapped Block class that handles unknown blocks gracefully.
   * When unknownBlockFallback option is enabled, returns a fallback block
   * instead of throwing for unknown block types.
   */
  function createBlockWithFallback (Block) {
    const options = data._options || {}
    if (!options.unknownBlockFallback) {
      return Block
    }

    const fallbackName = options.unknownBlockFallbackName || 'stone'

    // Wrap the fromProperties method to handle unknown blocks
    const OriginalBlock = Block
    function WrappedBlock (stateId, biomeId, nbt) {
      return OriginalBlock.call(this, stateId, biomeId, nbt)
    }

    // Inherit from Block
    WrappedBlock.prototype = Object.create(OriginalBlock.prototype)
    WrappedBlock.prototype.constructor = WrappedBlock

    // Copy static properties
    Object.setPrototypeOf(WrappedBlock, OriginalBlock)

    // Store original fromProperties
    const originalFromProperties = OriginalBlock.fromProperties.bind(OriginalBlock)

    WrappedBlock.fromProperties = function (name, properties, opts = {}) {
      // Check if block exists in registry
      const blockExists = OriginalBlock.registry && (
        OriginalBlock.registry.blocksByName[name] ||
        (OriginalBlock.registry.blocks && OriginalBlock.registry.blocks[name])
      )

      if (!blockExists) {
        // Return an unknown block placeholder
        try {
          const fallbackBlock = originalFromProperties(fallbackName, {}, opts)
          if (fallbackBlock) {
            fallbackBlock.unknown = true
            fallbackBlock.originalName = name
            fallbackBlock.originalProperties = properties
            if (fallbackBlock.displayName) {
              fallbackBlock.displayName = `Unknown (${name})`
            }
            return fallbackBlock
          }
        } catch (e) {
          // If fallback also fails, continue to throw original error
        }
      }

      return originalFromProperties(name, properties, opts)
    }

    return WrappedBlock
  }

  function loadHashedRuntimeIds (registry) {
    data.blocksByRuntimeId = {}
    let Block = require('prismarine-block')(registry)
    Block = createBlockWithFallback(Block)
    for (let i = 0; i < data.blockStates.length; i++) {
      const { name, states } = data.blockStates[i]
      const hash = Block.getHash(name, states)
      data.blocksByRuntimeId[hash] = { stateId: i, ...data.blocksByStateId[i] }
    }
  }
  function loadRuntimeIds () {
    data.blocksByRuntimeId = {}
    for (let i = 0; i < data.blockStates.length; i++) {
      data.blocksByRuntimeId[i] = { stateId: i, ...data.blocksByStateId[i] }
    }
  }

  /**
   * Returns a Block class with unknown block fallback support.
   * This should be used when initializing prismarine-chunk to handle
   * unknown blocks gracefully instead of throwing errors.
   */
  function getBlockClass () {
    const Block = require('prismarine-block')(data)
    return createBlockWithFallback(Block)
  }

  return {
    handleStartGame (packet) {
      loadItemStates(packet.itemstates)
      if (this.supportFeature('blockHashes') && packet.block_network_ids_are_hashes) {
        loadHashedRuntimeIds(this)
      } else {
        loadRuntimeIds()
      }
    },

    writeItemStates () {
      const itemstates = []
      for (const item of data.itemsArray) {
        // Custom items with different namespaces can also be in the palette
        let [ns, name] = item.name.split(':')
        if (!name) {
          name = ns
          ns = 'minecraft'
        }

        itemstates.push({ name: `${ns}:${name}`, runtime_id: item.id, component_based: ns !== 'minecraft' })
      }

      return itemstates
    },

    getBlockClass
  }
}
