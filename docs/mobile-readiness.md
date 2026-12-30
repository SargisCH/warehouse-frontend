# Mobile browser rollout

The scope follows the 31 admin and six auth paths registered in src/routes.tsx, including nested list, detail, create and edit screens. PWA installation, offline writes and caching remain separate work.

## Layout

Below the Chakra md breakpoint, MobileCards uses the existing themed Card. DataGrid supplies report and document fields, CustomTable supplies TanStack cells, and ResponsiveTable adapts the remaining Chakra tables with a single header row. Keep the header and body cell order aligned when adding conditional fields. Desktop keeps the table layout. Navigation uses the drawer, the dashboard stacks quick links, and form fields and actions wrap on narrow screens.

## Pagination

Deploy the backend branch before the corresponding frontend. The list endpoints accept a one-based page. Ten records form a page except for the existing stock history endpoint, which returns 25 and hasMore. Filter and sort before limiting. Requests without a page preserve full lookups for form controls. The existing supplies list defaults to its first page.

| Data | Paging and totals |
| --- | --- |
| Products and price list product search | Database pages with data and totalCount. Product list URLs retain page and sorting. Bulk selection is scoped to the displayed page. |
| Clients, groups, zones, managers, deliverers, warehouses, suppliers and price lists | Database pages with rows and totals.count. |
| Sales, returns, payments, refunds, repayments, transfers, company assets and cash histories | Database pages. Aggregate amounts and counts cover the complete filtered result. |
| Supplies and stock history | Use their existing backend pagination. The supply adapter maps data and total into the shared list shape. |
| Reports and warehouse stock | The server calculates totals, running balances or unit summaries over the complete result, then returns one page and totalCount. This reduces response size while leaving full aggregation on the server. |
| Document lines, allocations, per-asset entries and return review | The owning form or detail response holds the complete collection. Cards page it locally and retain controlled values. Manager stock selection spans pages. Selecting all requests the full matching deliverer stock for the review. |

For a new list, pass externallyPaged to its renderer and place ListPage alongside the result. Use useListPage with all active filters. Keep the pager mounted when a result becomes empty so it can recover from deletion of the last record. For manually run reports, reuse the submitted arguments while changing page.

## Verification

Use both English and Armenian. Check for horizontal overflow, drawer navigation, long labels, narrow actions and keyboard access. Test 0, 1, 10, 11 and 21 records, filtering from a later page, last-page deletion, totals, selection and unsaved edits across pages. Verify desktop table behavior at and above md.

The local Chrome smoke tests use an isolated admin fixture and mocked network responses. Before release, compare live API page boundaries and financial totals against the full filtered results, then verify create, edit, save and reopen with authorized test data.
