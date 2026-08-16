/**
 * @artistri/product-types — canonical product object types.
 *
 * See `docs/PRODUCT_ARCHITECTURE.md` for the full architecture.
 *
 * This package is deliberately decoupled from the live database
 * schema during Milestone 3. The mapping from existing tables (in
 * `@artistri/db`, `@artistri/schemas`) to these types happens in
 * adapter layers as each surface migrates.
 */

export * from './accounts';
export * from './works';
export * from './journeys';
export * from './commerce';
export * from './venues';
export * from './content-verticals';
export * from './channel-filters';
