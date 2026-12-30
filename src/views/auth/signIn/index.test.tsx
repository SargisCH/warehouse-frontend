import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import en from "translations/en/common.json";
import React from "react";
import "@testing-library/jest-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ChakraProvider } from "@chakra-ui/react";
import { MemoryRouter } from "react-router-dom";
import { fetchAuthSession, signIn, signOut } from "aws-amplify/auth";
import { useGetUserMutation } from "api/auth";
import SignIn from "./index";

jest.mock("aws-amplify/auth", () => ({
  signIn: jest.fn(),
  fetchAuthSession: jest.fn(),
  signOut: jest.fn(),
}));
jest.mock("api/auth", () => ({ useGetUserMutation: jest.fn() }));
jest.mock("react-redux", () => ({ useDispatch: () => jest.fn() }));
jest.mock("layouts/auth/Default", () => ({ children }: any) => <>{children}</>);
jest.mock("components/fullPageLoader/FullPageLoader", () => () => (
  <div role="status">Signing in</div>
));

const i18n = createInstance();
beforeAll(async () => {
  await i18n.init({
    lng: "en",
    resources: { en: { translation: { common: en } } },
  });
});

const getUser = jest.fn();
const unwrap = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  (useGetUserMutation as jest.Mock).mockReturnValue([
    getUser,
    { status: "uninitialized" },
  ]);
  getUser.mockReturnValue({ unwrap });
  unwrap.mockResolvedValue({ email: "user@example.com" });
  (fetchAuthSession as jest.Mock).mockResolvedValue({
    tokens: {
      accessToken: "existing-token",
      idToken: { payload: { email: "user@example.com" } },
    },
  });
  (signOut as jest.Mock).mockResolvedValue(undefined);
  (signIn as jest.Mock).mockResolvedValue({
    isSignedIn: true,
    nextStep: { signInStep: "DONE" },
  });
});

function submit() {
  render(
    <ChakraProvider>
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <SignIn />
        </I18nextProvider>
      </MemoryRouter>
    </ChakraProvider>,
  );
  fireEvent.change(screen.getByRole("textbox"), {
    target: { value: "user@example.com" },
  });
  fireEvent.change(screen.getByPlaceholderText(en.auth.passwordHint), {
    target: { value: "wrong-password" },
  });
  fireEvent.click(screen.getByRole("button", { name: en.auth.signIn }));
}

test("Cognito errors release the spinner and allow another attempt", async () => {
  (signIn as jest.Mock).mockRejectedValueOnce(
    new Error("Incorrect username or password."),
  );
  submit();
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Incorrect username or password.",
  );
  expect(screen.queryByRole("status")).toBeNull();
  expect(getUser).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: en.auth.signIn }));
  await waitFor(() => expect(getUser).toHaveBeenCalledWith("user@example.com"));
  await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
});

test("backend errors are shown instead of leaving the login spinner running", async () => {
  unwrap.mockRejectedValueOnce({
    data: { message: "Warehouse API is unavailable." },
  });
  submit();
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Warehouse API is unavailable.",
  );
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByRole("button", { name: en.auth.signIn })).toBeTruthy();
});

test("unsupported Cognito challenges show an explanation and release the spinner", async () => {
  (signIn as jest.Mock).mockResolvedValueOnce({
    isSignedIn: false,
    nextStep: { signInStep: "CONFIRM_SIGN_IN_WITH_TOTP_CODE" },
  });
  submit();
  expect(await screen.findByRole("alert")).toHaveTextContent(
    en.auth.additionalVerification,
  );
  expect(screen.queryByRole("status")).toBeNull();
  expect(getUser).not.toHaveBeenCalled();
});

test("an existing matching session resumes backend account loading", async () => {
  (signIn as jest.Mock).mockRejectedValueOnce({
    name: "UserAlreadyAuthenticatedException",
    message: "There is already a signed in user.",
  });
  submit();
  await waitFor(() => expect(getUser).toHaveBeenCalledWith("user@example.com"));
  await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
  expect(signOut).not.toHaveBeenCalled();
  expect(signIn).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("alert")).toBeNull();
});

test("a different existing account is signed out before authenticating the requested account", async () => {
  (signIn as jest.Mock).mockRejectedValueOnce({
    name: "UserAlreadyAuthenticatedException",
  });
  (fetchAuthSession as jest.Mock).mockResolvedValueOnce({
    tokens: {
      accessToken: "other-token",
      idToken: { payload: { email: "other@example.com" } },
    },
  });
  submit();
  await waitFor(() => expect(getUser).toHaveBeenCalledWith("user@example.com"));
  expect(signOut).toHaveBeenCalledTimes(1);
  expect(signIn).toHaveBeenCalledTimes(2);
  expect((signOut as jest.Mock).mock.invocationCallOrder[0]).toBeLessThan(
    (signIn as jest.Mock).mock.invocationCallOrder[1],
  );
  await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
});
