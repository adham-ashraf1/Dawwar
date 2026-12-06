import { getListingModelKey } from './listingModels.js'

export function buildMouseSpecificationsByModel(listings, specificationsById) {
  const specificationsByModel = new Map()
  for (const listing of listings) {
    if (listing.category !== 'Mice') continue
    const specifications = specificationsById[listing.id]
    if (specifications && Object.keys(specifications).length > 0) {
      specificationsByModel.set(getListingModelKey(listing), specifications)
    }
  }
  return specificationsByModel
}
