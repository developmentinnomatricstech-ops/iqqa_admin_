import * as catalog from './catalog'
import * as operations from './operations'

export const emptyData = { ...catalog, ...operations, offers: [], homepage: [], banners: [], settings: {} }
