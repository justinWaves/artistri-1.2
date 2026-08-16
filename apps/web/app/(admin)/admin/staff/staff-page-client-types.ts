/**
 * Identity of the inline panel open below a given staff row.
 *
 * Lifted to its own module so `<StaffRowActions>` can reference the
 * same union without importing the (client) `staff-page-client.tsx`
 * module. Keeping the type in a leaf module avoids a circular
 * import: the actions component is imported *by* the page client,
 * and re-importing the page client for the type would form a
 * cycle.
 */
export type StaffRowPanel = 'none' | 'edit' | 'password' | 'role' | 'remove';
