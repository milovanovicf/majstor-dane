import * as migration_20261202_184726_initial from './20261202_184726_initial';
import * as migration_20261202_192222_catalog from './20261202_192222_catalog';
import * as migration_20261203_123244_seo_redirects from './20261203_123244_seo_redirects';
import * as migration_20261203_160000_modeli_urls from './20261203_160000_modeli_urls';

export const migrations = [
  {
    up: migration_20261202_184726_initial.up,
    down: migration_20261202_184726_initial.down,
    name: '20261202_184726_initial',
  },
  {
    up: migration_20261202_192222_catalog.up,
    down: migration_20261202_192222_catalog.down,
    name: '20261202_192222_catalog',
  },
  {
    up: migration_20261203_123244_seo_redirects.up,
    down: migration_20261203_123244_seo_redirects.down,
    name: '20261203_123244_seo_redirects'
  },
  {
    up: migration_20261203_160000_modeli_urls.up,
    down: migration_20261203_160000_modeli_urls.down,
    name: '20261203_160000_modeli_urls',
  },
];
