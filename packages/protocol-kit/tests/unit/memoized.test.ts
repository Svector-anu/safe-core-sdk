import chai from 'chai'
import { createMemoizedFunction } from '@safe-global/protocol-kit/utils/memoized'

describe('createMemoizedFunction', () => {
  it('memoizes a successful result so the callback runs once per key', async () => {
    let calls = 0
    const memoized = createMemoizedFunction(async (value: number) => {
      calls += 1
      return value * 2
    })

    chai.expect(await memoized(21)).to.be.equal(42)
    chai.expect(await memoized(21)).to.be.equal(42)
    chai.expect(calls).to.be.equal(1)
  })

  it('does not memoize a rejected promise and retries on the next call', async () => {
    let calls = 0
    const memoized = createMemoizedFunction(async (value: number) => {
      calls += 1
      if (calls === 1) {
        throw new Error('transient failure')
      }
      return value * 2
    })

    let firstError: Error | undefined
    try {
      await memoized(21)
    } catch (error) {
      firstError = error as Error
    }
    chai.expect(firstError?.message).to.be.equal('transient failure')

    // Without evicting the rejected promise, this call would replay the cached rejection.
    chai.expect(await memoized(21)).to.be.equal(42)
    chai.expect(calls).to.be.equal(2)
  })
})
