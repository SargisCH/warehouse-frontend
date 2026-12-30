import { fireEvent, render, screen } from "@testing-library/react";
import { InstallPahak, PahakProvider } from "./Pahak";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

test("offers a browser prompt once, including across dashboard visits", () => {
  const view = (dashboard: boolean) => (
    <PahakProvider>{dashboard && <InstallPahak />}</PahakProvider>
  );
  const { rerender } = render(view(false));
  const prompt = jest.fn().mockResolvedValue(undefined);
  const event = Object.assign(
    new Event("beforeinstallprompt", { cancelable: true }),
    { prompt },
  );
  fireEvent(window, event);
  expect(event.defaultPrevented).toBe(true);
  rerender(view(true));
  fireEvent.click(screen.getByText("common.pwa.install"));
  expect(prompt).toHaveBeenCalledTimes(1);
  rerender(view(false));
  rerender(view(true));
  expect(screen.queryByText("common.pwa.install")).toBeNull();
});
