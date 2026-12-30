import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { DataGrid } from "./DataGrid";

jest.mock("@chakra-ui/react", () => ({
  ...(jest.requireActual("@chakra-ui/react") as object),
  useBreakpointValue: () => true,
}));
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

test("mobile cards preserve totals, row actions and the final partial page", () => {
  const rows = Array.from({ length: 11 }, (_, i) => ({ name: "Row " + i }));
  const edit = jest.fn();
  const grid = (items: typeof rows) => (
    <MemoryRouter>
      <DataGrid
        columns={[{ id: "name", label: "Name" }]}
        rows={items}
        rowKey={(row) => row.name}
        totals={{ name: "Overall" }}
        onRowClick={edit}
        emptyText="Empty"
      />
    </MemoryRouter>
  );
  const { rerender } = render(grid(rows));
  expect(screen.queryByText("Row 10")).toBeNull();
  fireEvent.click(screen.getByText("common.next"));
  expect(screen.getByText("Row 10")).toBeTruthy();
  expect(screen.getByText("Overall")).toBeTruthy();
  fireEvent.click(screen.getByText("common.edit"));
  expect(edit).toHaveBeenCalledWith(rows[10]);
  rerender(grid(rows.slice(0, 2)));
  expect(screen.getByText("Row 0")).toBeTruthy();
  expect(screen.queryByText("common.next")).toBeNull();
  rerender(grid([]));
  expect(screen.getByText("Empty")).toBeTruthy();
});

test("a server page is never truncated or given a second pager", () => {
  const rows = Array.from({ length: 25 }, (_, id) => ({ id }));
  render(
    <MemoryRouter>
      <DataGrid
        externallyPaged
        columns={[{ id: "id", label: "ID" }]}
        rows={rows}
        rowKey={(row) => row.id}
      />
    </MemoryRouter>,
  );
  expect(screen.getByText("24")).toBeTruthy();
  expect(screen.queryByText("common.next")).toBeNull();
});
