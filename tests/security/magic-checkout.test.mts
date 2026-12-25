import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  createMagicReceipt,
  decodeMagicCart,
  encodeMagicCart,
  isMagicReceipt,
  magicStateName,
  normalizeMagicPhone,
  promotionValue,
} from '../../lib/razorpay/magic-core.ts'

const A = '11111111-1111-4111-8111-111111111111'
const B = '22222222-2222-4222-8222-222222222222'

test('cart note round-trips and rejects tampering', () => {
  const note = encodeMagicCart([{ productId: A, quantity: 2 }, { productId: B, quantity: 1 }])
  assert.deepEqual(decodeMagicCart(note), [{ productId: A, quantity: 2 }, { productId: B, quantity: 1 }])
  assert.equal(decodeMagicCart(`${A}:7`), null)
  assert.equal(decodeMagicCart(`${A}:0`), null)
  assert.equal(decodeMagicCart(`${A}:1,${A}:1`), null)
  assert.equal(decodeMagicCart(`${A}:4,${B}:3`), null)
  assert.equal(decodeMagicCart('not-a-uuid:1'), null)
  assert.equal(decodeMagicCart(`${A}:1:9`), null)
  assert.equal(decodeMagicCart(undefined), null)
})

test('receipt fits Razorpay limits and is recognisable', () => {
  const receipt = createMagicReceipt('abcdef0123456789abcdef')
  assert.ok(receipt.length <= 40)
  assert.ok(isMagicReceipt(receipt))
  assert.equal(isMagicReceipt('receipt_123'), false)
})

test('phone numbers normalise to 10 digits', () => {
  assert.equal(normalizeMagicPhone('+919876543210'), '9876543210')
  assert.equal(normalizeMagicPhone('09876543210'), '9876543210')
  assert.equal(normalizeMagicPhone('9876543210'), '9876543210')
  assert.equal(normalizeMagicPhone('+15551234567'), null)
  assert.equal(normalizeMagicPhone('12345'), null)
})

test('state codes become names', () => {
  assert.equal(magicStateName('RJ'), 'Rajasthan')
  assert.equal(magicStateName('Punjab'), 'Punjab')
})

test('promotion value excludes the combo saving', () => {
  assert.equal(promotionValue(5000 + 15000, 5000), 15000)
  assert.equal(promotionValue(3000, 5000), 0)
})
