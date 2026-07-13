export const  LOGIN = async (page) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  // await page.goto("https://sipbg.gov.bg/EIT.Web/");
  await page.goto("https://<TEST_HOST>/EIT.Web/");
  await page.waitForTimeout(2000);
  await page.getByTestId("profile-menu-button").click();
  await page.waitForTimeout(2000);
  await page.getByText("Вход").click();
  await page.fill("#Input_UserName", "admin");

  await page.fill("#loginPassword", "парола");

  if (
    await page.getByRole("button", { name: "LOG IN", exact: true }).isVisible()
  ) {
    await page.getByRole("button", { name: "LOG IN", exact: true }).click();
  } else if (
    await page.getByRole("button", { name: "ВХОД", exact: true }).isVisible()
  ) {
    await page.getByRole("button", { name: "ВХОД", exact: true }).click();
  }
};

export const URL = async (page) => {
await page.setViewportSize({ width: 1920, height: 1080 });
await page.goto("https://<TEST_HOST>/EIT.Web/");
// await page.goto("https://sipbg.gov.bg/EIT.Web/");
};

export const login_Service_1_2 = async (page) => {
  // await page.goto("https://sipbg.gov.bg/EIT.Web/");
  await page.goto("https://<TEST_HOST>/EIT.Web/");
  await page.getByTestId("profile-menu-button").click();
  await page.waitForTimeout(2000);
  await page.getByText("Вход").click();
  await page.fill("#Input_UserName", "admin");
  await page.fill("#loginPassword", "парола");
  if (
    await page.getByRole("button", { name: "LOG IN", exact: true }).isVisible()
  ) {
    await page.getByRole("button", { name: "LOG IN", exact: true }).click();
  } else if (
    await page.getByRole("button", { name: "ВХОД", exact: true }).isVisible()
  ) {
    await page.getByRole("button", { name: "ВХОД", exact: true }).click();
  }
  await page.waitForSelector('canvas').toBeVisible();
};

export const user12 = async (page) => {
  //User Manicipality
  await page.goto("https://sipbg.gov.bg/EIT.Web/");
  await page.getByTestId("profile-menu-button").click();
  await page.waitForTimeout(2000);
  await page.getByText("Вход").click();
  await page.fill("#Input_UserName", "user12");
  await page.fill("#loginPassword", "парола");
  if (
    await page.getByRole("button", { name: "LOG IN", exact: true }).isVisible()
  ) {
    await page.getByRole("button", { name: "LOG IN", exact: true }).click();
  } else if (
    await page.getByRole("button", { name: "ВХОД", exact: true }).isVisible()
  ) {
    await page.getByRole("button", { name: "ВХОД", exact: true }).click();
  }
};

export const selectService4 = async (page) => {
  await page.getByRole("button", { name: "Услуги" }).click();
  await page.waitForTimeout(1000);
  await page.waitForSelector("ul");
  await page.getByText("Компетентни органи, правомощия и оператори").click();
};

export const ScrollToBottom = async (page) => {
  await page.waitForSelector("p");
  await page.locator("#nav-tabpanel-servicesTab").evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
};

export const REGISTER_BUTTON = async (page) => {
  const button = page.getByRole("button", { name: "Регистри" });

  await expect(button).toBeVisible();
  await button.click();
};
