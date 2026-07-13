import { test, expect } from "@playwright/test";
import { mockUser, mockUnauthenticated, gotoPage } from "../fixtures/auth.fixture";

test.describe("Автентикация и оторизация", () => {
  test("неавтентикиран потребител вижда начална страница / login prompt", async ({ page }) => {
    await mockUnauthenticated(page);
    await page.goto("/#/pages/napusers");
    // App redirects unauthenticated users to "/" which renders HomeRouter
    // HomeRouter redirects user=null to /unauthorized
    await page.waitForLoadState("networkidle");
    await expect(page).not.toHaveURL(/pages\/napusers/);
  });

  test("потребител без роля се пренасочва към /unauthorized при NAP страница", async ({ page }) => {
    await mockUser(page, "none");
    await page.route("**/bff/NAPUsers/Get", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [] }) })
    );
    await gotoPage(page, "/#/pages/napusers");
    await expect(page.getByText("Нямате достъп")).toBeVisible({ timeout: 10000 });
  });

  test("потребител без роля се пренасочва към /unauthorized при EIT страница", async ({ page }) => {
    await mockUser(page, "none");
    await gotoPage(page, "/#/pages/eitusers");
    await expect(page.getByText("Нямате достъп")).toBeVisible({ timeout: 10000 });
  });

  test("NAP_Admin има достъп до NAP потребители", async ({ page }) => {
    await mockUser(page, "NAP_Admin");
    await page.route("**/bff/NAPUsers/Get", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [] }) })
    );
    await page.route("**/bff/Roles/GetAllNAP**", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [] }) })
    );
    await page.route("**/bff/Roles/GetAllNAPRolesOptions", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([]) })
    );
    await page.route("**/bff/Permissions/GetAllNAPPermissionOptions", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([]) })
    );
    await gotoPage(page, "/#/pages/napusers");
    await expect(page.getByRole("heading", { name: "Потребители", exact: true })).toBeVisible();
  });

  test("EIT_Admin има достъп до EIT потребители", async ({ page }) => {
    await mockUser(page, "EIT_Admin");
    await page.route("**/bff/EITUsers/Get", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [] }) })
    );
    await page.route("**/bff/Roles/GetAllEIT**", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [] }) })
    );
    await page.route("**/bff/Roles/GetAllEITRolesOptions", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([]) })
    );
    await page.route("**/bff/Permissions/GetAllEITPermissionOptions", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([]) })
    );
    await gotoPage(page, "/#/pages/eitusers");
    await expect(page.getByRole("heading", { name: "Потребители", exact: true })).toBeVisible();
  });

  test("NAP_Admin няма достъп до EIT страница", async ({ page }) => {
    await mockUser(page, "NAP_Admin");
    await gotoPage(page, "/#/pages/eitusers");
    await expect(page.getByText("Нямате достъп")).toBeVisible({ timeout: 10000 });
  });

  test("EIT_Admin няма достъп до NAP защитени страници", async ({ page }) => {
    await mockUser(page, "EIT_Admin");
    await gotoPage(page, "/#/pages/napusers");
    await expect(page.getByText("Нямате достъп")).toBeVisible({ timeout: 10000 });
  });
});
