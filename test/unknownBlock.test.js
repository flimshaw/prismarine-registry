/* eslint-env mocha */

const assert = require('assert')
const Registry = require('../lib/index')

describe('unknownBlockFallback', function () {
  it('should store options in registry data', function () {
    const options = {
      unknownBlockFallback: true,
      unknownBlockFallbackName: 'air'
    }
    const registry = Registry('bedrock_1.21.130', options)

    assert.strictEqual(registry._options.unknownBlockFallback, true)
    assert.strictEqual(registry._options.unknownBlockFallbackName, 'air')
  })

  it('should default to no options if not provided', function () {
    const registry = Registry('bedrock_1.21.130')

    assert.deepStrictEqual(registry._options, {})
  })

  it('should work with PC versions', function () {
    const options = {
      unknownBlockFallback: true
    }
    const registry = Registry('1.18', options)

    assert.strictEqual(registry._options.unknownBlockFallback, true)
  })
})
