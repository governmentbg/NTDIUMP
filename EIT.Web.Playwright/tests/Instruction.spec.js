import { test, expect } from "@playwright/test";
import { LOGIN} from "../utils/constants";
import { user12 } from "../utils/constants";


test.describe('Instruction', () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await LOGIN(page);
});


  test("TC-01: Instruction", async ({ page }) => {
    //Регистър на дейностите - търсене по организация

const page1Promise = page.waitForEvent('popup');
await page.getByRole('button', { name: 'Потребителско ръководство' }).click();
const page1 = await page1Promise;
});
});


