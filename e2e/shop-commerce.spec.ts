/**
 * Real-browser test of the shop commerce flow.
 *
 *   teacher  → adds a priced question set, copies the share link
 *   student  → opens the link, pays (bKash/Nagad/Rocket + Transaction ID)
 *   admin    → checks the payment and approves it
 *   student  → the set unlocks; the PDF purchase follows the same path
 *   teacher  → sees the sale and the 70% share in earnings
 *
 * Needs the backend on :3002 with the local database. Fixtures come from
 * backend/scripts/e2e/browser-fixtures.ts (run automatically).
 */
import { execSync } from "node:child_process";
import path from "node:path";

import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";

const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

type Fixtures = {
  slug: string;
  setId: string;
  setTitle: string;
  freeSetId: string;
  freeSetTitle: string;
  subscriptionSetId: string;
  subscriptionSetTitle: string;
  pdfId: string;
  pdfTitle: string;
  studentMobile: string;
  trxId: string;
  pdfTrxId: string;
  tokens: { teacher: string; student: string; admin: string };
};

let fx: Fixtures;
const newTrx = () => `UIBROWSER${Date.now().toString(36).toUpperCase()}`;

test.beforeAll(() => {
  const backend = path.resolve(__dirname, "../../backend");
  const output = execSync("npx tsx --env-file=.env scripts/e2e/browser-fixtures.ts", {
    cwd: backend,
    encoding: "utf8",
    shell: "cmd.exe",
    timeout: 180_000,
  });
  const line = output.split("\n").find((l) => l.startsWith("FIXTURES "));
  if (!line) throw new Error(`Fixtures did not print. Output:\n${output}`);
  fx = JSON.parse(line.slice("FIXTURES ".length)) as Fixtures;
});

/** A fresh browser session signed in as one role (each role has its own cookies and storage). */
async function signedIn(browser: Browser, token: string): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ locale: "bn-BD", baseURL: BASE_URL });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE_URL });
  await context.addInitScript((t) => window.localStorage.setItem("auth_token", t), token);
  const page = await context.newPage();
  return { context, page };
}

test.describe.serial("shop commerce", () => {
  let newSetTitle = "";

  test("teacher adds a priced question set and copies the share link", async ({ browser }) => {
    const { context, page } = await signedIn(browser, fx.tokens.teacher);
    try {
      await page.goto("/teacher/content");
      await expect(page.getByText("আপনার শপের লিংক")).toBeVisible();
      await expect(page.locator("p", { hasText: fx.setTitle })).toBeVisible();

      newSetTitle = `ব্রাউজার টেস্ট সেট ${Date.now().toString(36)}`;
      await page.getByRole("button", { name: "প্রশ্নসেট", exact: true }).click();
      await page.locator("select").first().selectOption({ index: 1 });
      await page.getByPlaceholder("নাম / শিরোনাম").fill(newSetTitle);
      await page.getByPlaceholder("দাম (৳), ০ = ফ্রি").fill("30");
      await page.getByRole("button", { name: "প্রশ্নসেট যোগ করুন" }).click();

      const row = page.locator("div.rounded-lg", { hasText: newSetTitle });
      await expect(row).toBeVisible();
      await expect(row.getByText(/প্রশ্ন · ৳৩০/)).toBeVisible();

      await row.getByRole("button", { name: "লিংক", exact: true }).click();
      await expect(page.getByText("লিংক কপি হয়েছে")).toBeVisible();
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      expect(copied).toContain(`/shops/${fx.slug}/sets/`);

      await expect(page.getByText("আপনার শপের কনটেন্ট ব্যবস্থাপনা")).toBeVisible();
      await expect(page.getByText("প্রশ্ন ব্যবস্থাপনা")).toBeVisible();
      const manageRow = page.locator("div.rounded-lg", { hasText: newSetTitle });
      await manageRow.getByTitle("সম্পাদনা").click();
      await page.getByRole("dialog").getByLabel("শিরোনাম").fill(`${newSetTitle} (সম্পাদিত)`);
      await page.getByRole("dialog").getByRole("button", { name: "সংরক্ষণ" }).click();
      await expect(page.getByRole("dialog")).toBeHidden();
      await page.reload();
      await expect(page.locator("p", { hasText: `${newSetTitle} (সম্পাদিত)` })).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test("student opens the shared link and submits a payment", async ({ browser }) => {
    const { context, page } = await signedIn(browser, fx.tokens.student);
    try {
      await page.goto(`/shops/${fx.slug}/sets/${fx.setId}`);
      await expect(page.getByRole("heading", { name: fx.setTitle })).toBeVisible();
      await expect(page.getByText("৳৫০").first()).toBeVisible();

      await page.getByRole("button", { name: "নগদ", exact: true }).click();
      await page.getByPlaceholder("যে নম্বর থেকে পাঠিয়েছেন").fill(fx.studentMobile);
      await page.getByPlaceholder("Transaction ID").fill(fx.trxId);
      await page.getByRole("button", { name: /পেমেন্ট জমা দিন/ }).click();

      await expect(page.getByText("আপনার পেমেন্ট যাচাই হচ্ছে")).toBeVisible();
      await expect(page.getByText(fx.trxId)).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test("admin approves the payment and the student unlocks the set", async ({ browser }) => {
    const admin = await signedIn(browser, fx.tokens.admin);
    try {
      await admin.page.goto("/admin/shop-orders");
      const row = admin.page.locator("tr", { hasText: fx.trxId });
      await expect(row).toBeVisible();
      await expect(row.getByText("৩৫")).toBeVisible();
      await row.getByRole("button", { name: /অনুমোদন/ }).click();
      await admin.page.getByRole("button", { name: "নিশ্চিতভাবে অনুমোদন" }).click();
      await expect(admin.page.getByText(/অনুমোদিত। শিক্ষককে/)).toBeVisible();
    } finally {
      await admin.context.close();
    }

    const student = await signedIn(browser, fx.tokens.student);
    try {
      await student.page.goto(`/shops/${fx.slug}/sets/${fx.setId}`);
      await expect(student.page.getByText("আপনি এটি কিনেছেন")).toBeVisible();
      await student.page.getByRole("link", { name: "পরীক্ষা দিন" }).click();
      await expect(student.page).toHaveURL(new RegExp(`/exam/${fx.setId}$`));
      await expect(student.page.getByTestId("option-A").first()).toBeVisible();
    } finally {
      await student.context.close();
    }

    const teacher = await signedIn(browser, fx.tokens.teacher);
    try {
      await teacher.page.goto("/teacher/earnings");
      const sale = teacher.page.locator("tr", { hasText: fx.trxId });
      await expect(sale).toBeVisible();
      await expect(sale.getByText("৳৩৫")).toBeVisible();
      await expect(teacher.page.getByText("৭ দিন হোল্ডে")).toBeVisible();
    } finally {
      await teacher.context.close();
    }
  });

  test("student buys the PDF through the same path", async ({ browser }) => {
    const student = await signedIn(browser, fx.tokens.student);
    try {
      await student.page.goto(`/shops/${fx.slug}/pdfs/${fx.pdfId}`);
      await expect(student.page.getByRole("heading", { name: fx.pdfTitle })).toBeVisible();
      await expect(student.page.getByText("৳২০").first()).toBeVisible();
      await student.page.getByPlaceholder("যে নম্বর থেকে পাঠিয়েছেন").fill(fx.studentMobile);
      await student.page.getByPlaceholder("Transaction ID").fill(fx.pdfTrxId);
      await student.page.getByRole("button", { name: /পেমেন্ট জমা দিন/ }).click();
      await expect(student.page.getByText("আপনার পেমেন্ট যাচাই হচ্ছে")).toBeVisible();
    } finally {
      await student.context.close();
    }

    const admin = await signedIn(browser, fx.tokens.admin);
    try {
      await admin.page.goto("/admin/shop-orders");
      const row = admin.page.locator("tr", { hasText: fx.pdfTrxId });
      await expect(row).toBeVisible();
      await row.getByRole("button", { name: /অনুমোদন/ }).click();
      await admin.page.getByRole("button", { name: "নিশ্চিতভাবে অনুমোদন" }).click();
      await expect(admin.page.getByText(/অনুমোদিত। শিক্ষককে/)).toBeVisible();
    } finally {
      await admin.context.close();
    }

    const unlocked = await signedIn(browser, fx.tokens.student);
    try {
      await unlocked.page.goto(`/shops/${fx.slug}/pdfs/${fx.pdfId}`);
      await expect(unlocked.page.getByText("আপনি এটি কিনেছেন")).toBeVisible();
      await expect(unlocked.page.getByRole("button", { name: /PDF খুলুন/ })).toBeVisible();
    } finally {
      await unlocked.context.close();
    }
  });

  test("a student finds the teacher shop and a single set from shared links", async ({ browser }) => {
    const context = await browser.newContext({ locale: "bn-BD", baseURL: BASE_URL });
    try {
      const page = await context.newPage();
      await page.goto("/shops");
      await expect(page.getByText("শিক্ষকদের শপ")).toBeVisible();
      await page.goto(`/shops/${fx.slug}`);
      await expect(page.locator("p", { hasText: fx.setTitle })).toBeVisible();
      await expect(page.getByRole("button", { name: "শপের লিংক কপি করুন" })).toBeVisible();
      await page.getByRole("link", { name: /বিস্তারিত ও কিনুন|খুলুন/ }).first().click();
      await expect(page).toHaveURL(/\/shops\/[^/]+\/(sets|pdfs)\//);
      await expect(page.getByRole("button", { name: /লিংক কপি করুন/ }).first()).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test("guest plays a free shop set: answers and a scored exam, no login", async ({ browser }) => {
    const guest = await browser.newContext({ locale: "bn-BD", baseURL: BASE_URL });
    try {
      const page = await guest.newPage();
      await page.goto(`/shops/${fx.slug}/sets/${fx.freeSetId}`);
      await expect(page.getByRole("link", { name: "পরীক্ষা দিন" })).toBeVisible();
      await expect(page.getByRole("link", { name: "উত্তর দেখুন" })).toBeVisible();

      await page.getByRole("link", { name: "উত্তর দেখুন" }).click();
      await expect(page).toHaveURL(/mode=answers/);
      await expect(page.getByText(/ফ্রি প্রশ্ন 1/)).toBeVisible();

      await page.goto(`/shops/${fx.slug}/sets/${fx.freeSetId}`);
      await page.getByRole("link", { name: "পরীক্ষা দিন" }).click();
      await expect(page).toHaveURL(/mode=exam/);
      await expect(page.getByText(/ফ্রি প্রশ্ন 1/)).toBeVisible();
      await page.getByTestId("option-B").first().click();
      await page.getByTestId("option-B").nth(1).click();
      await expect(page.getByTestId("guest-submit")).toBeEnabled();
      await page.getByTestId("guest-submit").click();
      await expect(page.getByText(/\/\s*২/)).toBeVisible();
    } finally {
      await guest.close();
    }
  });

  test("logged-in student plays the free set through the member exam and answers", async ({ browser }) => {
    const student = await signedIn(browser, fx.tokens.student);
    try {
      await student.page.goto(`/shops/${fx.slug}/sets/${fx.freeSetId}`);
      await student.page.getByRole("link", { name: "পরীক্ষা দিন" }).click();
      await expect(student.page).toHaveURL(new RegExp(`/exam/${fx.freeSetId}$`));
      await expect(student.page.getByText(/ফ্রি প্রশ্ন 1/)).toBeVisible();
      await student.page.getByTestId("option-A").first().click();
      await student.page.getByTestId("exam-submit").click();
      await student.page.getByTestId("exam-confirm-submit").click();
      await expect(student.page).toHaveURL(/\/marksheet\//, { timeout: 30_000 });

      await student.page.goto(`/shops/${fx.slug}/sets/${fx.freeSetId}`);
      await student.page.getByRole("link", { name: "উত্তর দেখুন" }).click();
      await expect(student.page).toHaveURL(new RegExp(`/exam/answers/${fx.freeSetId}$`));
      await expect(student.page.getByText(/ফ্রি প্রশ্ন 1/)).toBeVisible();
    } finally {
      await student.context.close();
    }
  });

  test("guest is gated on a paid set while the buyer gets both actions", async ({ browser }) => {
    const guest = await browser.newContext({ locale: "bn-BD", baseURL: BASE_URL });
    try {
      const page = await guest.newPage();
      await page.goto(`/shops/${fx.slug}/sets/${fx.setId}`);
      await page.getByRole("link", { name: "পরীক্ষা দিন" }).click();
      await expect(page).toHaveURL(/\/play\?mode=exam/);
      await expect(page.getByRole("link", { name: "কিনে নিন" })).toBeVisible();
      await expect(page.getByTestId("option-A")).toHaveCount(0);
    } finally {
      await guest.close();
    }

    const buyer = await signedIn(browser, fx.tokens.student);
    try {
      await buyer.page.goto(`/shops/${fx.slug}/sets/${fx.setId}`);
      await buyer.page.getByRole("link", { name: "উত্তর দেখুন" }).click();
      await expect(buyer.page).toHaveURL(new RegExp(`/exam/answers/${fx.setId}$`));
      await expect(buyer.page.getByText(/ব্রাউজার প্রশ্ন 1/)).toBeVisible();
    } finally {
      await buyer.context.close();
    }

    const admin = await signedIn(browser, fx.tokens.admin);
    try {
      await admin.page.goto(`/shops/${fx.slug}/sets/${fx.setId}`);
      await expect(admin.page.getByText("আপনি অ্যাডমিন, সরাসরি খুলুন")).toBeVisible();
      await admin.page.getByRole("link", { name: "উত্তর দেখুন" }).click();
      await expect(admin.page).toHaveURL(new RegExp(`/exam/answers/${fx.setId}$`));
      await expect(admin.page.getByText(/ব্রাউজার প্রশ্ন 1/)).toBeVisible();
    } finally {
      await admin.context.close();
    }
  });

  test("legacy subscription set: guest gated, member gets both modes", async ({ browser }) => {
    const guest = await browser.newContext({ locale: "bn-BD", baseURL: BASE_URL });
    try {
      const page = await guest.newPage();
      await page.goto(`/shops/${fx.slug}/sets/${fx.subscriptionSetId}`);
      await expect(page.getByText("সাবস্ক্রিপশন", { exact: true })).toBeVisible();
      await expect(page.getByText("পরীক্ষা ও উত্তর দেখতে লগইন করুন")).toBeVisible();
      await page.getByRole("link", { name: "পরীক্ষা দিন" }).click();
      await expect(page.getByText(/সাবস্ক্রিপশন\/ট্রায়ালের সেট/)).toBeVisible();
      await expect(page.getByText(/সাবস্ক্রিপশন প্রশ্ন 1/)).toHaveCount(0);
    } finally {
      await guest.close();
    }

    const student = await signedIn(browser, fx.tokens.student);
    try {
      await student.page.goto(`/shops/${fx.slug}/sets/${fx.subscriptionSetId}`);
      await expect(student.page.getByText("আপনার সাবস্ক্রিপশন বা ফ্রি ট্রায়াল দিয়ে খুলুন")).toBeVisible();
      await student.page.getByRole("link", { name: "উত্তর দেখুন" }).click();
      await expect(student.page).toHaveURL(new RegExp(`/exam/answers/${fx.subscriptionSetId}$`));
      await expect(student.page.getByText(/সাবস্ক্রিপশন প্রশ্ন 1/)).toBeVisible();

      await student.page.goto(`/shops/${fx.slug}/sets/${fx.subscriptionSetId}`);
      await student.page.getByRole("link", { name: "পরীক্ষা দিন" }).click();
      await expect(student.page).toHaveURL(new RegExp(`/exam/${fx.subscriptionSetId}$`));
      await expect(student.page.getByTestId("option-A").first()).toBeVisible();
    } finally {
      await student.context.close();
    }
  });

  test("platform guest practice still opens", async ({ browser }) => {
    const guest = await browser.newContext({ locale: "bn-BD", baseURL: BASE_URL });
    try {
      const page = await guest.newPage();
      await page.goto("/mcq");
      await expect(page.locator('a[href^="/mcq/practice/"]').first()).toBeVisible({ timeout: 30_000 });
    } finally {
      await guest.close();
    }
  });

  test("docx picker searches by topic and shows topic labels", async ({ browser }) => {
    const admin = await signedIn(browser, fx.tokens.admin);
    try {
      const page = admin.page;
      await page.goto("/docs");
      await expect(page.getByText("১. প্রশ্নসেট বেছে নিন")).toBeVisible();

      await page.getByRole("combobox").nth(0).click();
      await page.getByRole("option", { name: /৯ম-২০তম গ্রেডের প্রস্তুতি/ }).click();
      await page.getByRole("combobox").nth(1).click();
      await page.getByRole("option", { name: /১৪তম - ২০তম গ্রেড পরীক্ষার প্রস্তুতি/ }).click();

      const search = page.getByPlaceholder("প্রশ্নসেট বা টপিক খুঁজুন");
      await expect(search).toBeVisible();
      await search.fill("নির্বাচন");
      await expect(page.getByText(/টপিক:/).first()).toBeVisible({ timeout: 30_000 });
      await expect(page.getByText(/নির্বাচন/).first()).toBeVisible({ timeout: 30_000 });
      await expect(page.getByText(/মোট \d+ টি/)).toBeVisible();
    } finally {
      await admin.context.close();
    }
  });

  test("docs pagination exposes all sets in a large sub-category", async ({ browser }) => {
    const admin = await signedIn(browser, fx.tokens.admin);
    try {
      const page = admin.page;
      await page.goto("/docs");
      await page.getByRole("combobox").nth(0).click();
      await page.getByRole("option", { name: /৯ম-২০তম গ্রেডের প্রস্তুতি/ }).click();
      await page.getByRole("combobox").nth(1).click();
      await page.getByRole("option", { name: /১৪তম - ২০তম গ্রেড পরীক্ষার প্রস্তুতি/ }).click();

      const counter = page.getByText(/মোট .* পেইজ/);
      await expect(counter).toBeVisible();
      await expect
        .poll(async () => {
          const label = await counter.innerText();
          const raw = label.match(/মোট\s*([\d০-৯]+)/)?.[1] ?? "0";
          return Number(raw.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))));
        })
        .toBeGreaterThan(20);

      const next = page.getByRole("button", { name: /পরে/ });
      await expect(next).toBeEnabled();
      await next.click();
      await expect(page.getByText(/পেইজ 2\//)).toBeVisible();
    } finally {
      await admin.context.close();
    }
  });

  test("shops link is visible with an icon on desktop and mobile", async ({ browser }) => {
    const desktop = await browser.newContext({ locale: "bn-BD", baseURL: BASE_URL, viewport: { width: 1280, height: 800 } });
    try {
      const page = await desktop.newPage();
      await page.goto("/");
      const headerLink = page.locator('header a[href="/shops"]:visible');
      await expect(headerLink).toBeVisible();
      await expect(headerLink.locator("svg")).toBeVisible();
    } finally {
      await desktop.close();
    }

    const mobile = await browser.newContext({
      locale: "bn-BD",
      baseURL: BASE_URL,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    try {
      const page = await mobile.newPage();
      await page.goto("/");
      await expect(page.locator('header a[href="/shops"]:visible')).toBeVisible();
      const bottomLink = page.locator('nav[aria-label="Primary"] a[href="/shops"]');
      await expect(bottomLink).toBeVisible();
      await expect(bottomLink.locator("svg")).toBeVisible();
      await expect(bottomLink).toContainText("শপ");
      await bottomLink.click();
      await expect(page).toHaveURL(/\/shops$/);
    } finally {
      await mobile.close();
    }
  });

  test("paid questions stay behind login and the owner's own access", async ({ browser }) => {
    const { context, page } = await signedIn(browser, fx.tokens.teacher);
    try {
      const response = await page.request.get(`/api/v1/question-sets/exam-questions/${fx.setId}`, {
        headers: { Authorization: `Bearer ${fx.tokens.teacher}` },
      });
      expect(response.status()).toBe(200);
    } finally {
      await context.close();
    }

    const anonymous = await browser.newContext({ baseURL: BASE_URL });
    try {
      const page = await anonymous.newPage();
      const response = await page.request.get(`/api/v1/question-sets/exam-questions/${fx.setId}`);
      expect(response.status()).toBe(401);
    } finally {
      await anonymous.close();
    }
  });
});
