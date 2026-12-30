import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ListPage, useListPage } from "./ListPage";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

function List({ term, count }: { term: string; count?: number }) {
  const paging = useListPage({ term });
  return (
    <MemoryRouter>
      <span>request {paging.page}</span>
      <ListPage {...paging} count={count} />
    </MemoryRouter>
  );
}

test("server paging resets on filter changes, waits for counts and clamps after deletion", () => {
  const { rerender } = render(<List term="a" count={21} />);
  fireEvent.click(screen.getByText("common.next"));
  fireEvent.click(screen.getByText("common.next"));
  expect(screen.getByText("3 / 3")).toBeTruthy();
  rerender(<List term="a" />);
  expect(screen.getByText("request 3")).toBeTruthy();
  rerender(<List term="a" count={20} />);
  expect(screen.getByText("2 / 2")).toBeTruthy();
  rerender(<List term="b" count={11} />);
  expect(screen.getByText("1 / 2")).toBeTruthy();
  rerender(<List term="b" count={10} />);
  expect(screen.queryByText("common.next")).toBeNull();
});
