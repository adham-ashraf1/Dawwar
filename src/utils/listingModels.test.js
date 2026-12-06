import assert from 'node:assert/strict'
import test from 'node:test'
import { getListingModelKey, groupListingsByModel } from './listingModels.js'
import { buildMouseSpecificationsByModel } from './mouseSpecs.js'

test('groups product colors into one model and exposes each color once', () => {
  const groups = groupListingsByModel([
    {
      id: 1,
      name: 'VXE V3 Pro Tri-Mode Gaming Mouse (Black)',
      brand: 'VXE',
      category: 'Mice',
      color: 'Black',
      shop: 'HardwareMarket',
      productUrl: 'https://example.com/v3-pro-black',
      price: 1000,
    },
    {
      id: 2,
      name: 'VXE V3 Pro Tri-Mode Gaming Mouse (White)',
      brand: 'VXE',
      category: 'Mice',
      color: 'White',
      shop: 'HardwareMarket',
      productUrl: 'https://example.com/v3-pro-white',
      price: 1000,
    },
  ])

  assert.equal(groups.length, 1)
  assert.deepEqual(groups[0].colors, ['Black', 'White'])
})

test('keeps VXE R1 SE+ specifications separate from the R1 model', () => {
  const r1 = {
    id: 1,
    name: 'VXE Dragonfly R1 Tri-Mode Wireless Gaming Mouse',
    brand: 'VXE',
    category: 'Mice',
  }
  const r1SePlus = {
    id: 2,
    name: 'VXE Dragonfly R1 SE+ Tri-Mode Wireless Gaming Mouse',
    brand: 'VXE',
    category: 'Mice',
  }
  const specificationsByModel = buildMouseSpecificationsByModel([r1, r1SePlus], {
    1: { sensor: 'R1 sensor' },
    2: { sensor: 'R1 SE+ sensor' },
  })

  assert.notEqual(getListingModelKey(r1), getListingModelKey(r1SePlus))
  assert.equal(specificationsByModel.get(getListingModelKey(r1)).sensor, 'R1 sensor')
  assert.equal(specificationsByModel.get(getListingModelKey(r1SePlus)).sensor, 'R1 SE+ sensor')
})
