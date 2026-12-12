/**
 * Real-Chrome check that the classic PDF still renders when the Google
 * Fonts files never arrive. Puppeteer is wrapped, not mocked: every page
 * serves a stub font stylesheet and leaves `fonts.gstatic.com` hanging.
 * Skipped when `CI_NO_CHROME` is set, like `atsPdfIntegration.test.ts`.
 */
import puppeteer, { Browser, Page } from 'puppeteer';
import { renderPdfBuffer } from '@/services/createPDF';

const STUB_FONT_CSS = "@font-face { font-family: 'Barlow'; src: url(https://fonts.gstatic.com/stalled.woff2) format('woff2'); }";

const describeChrome = process.env['CI_NO_CHROME'] ? describe.skip : describe;

describeChrome('classic PDF with a stalled web-font download', () => {
  const realLaunch = puppeteer.launch.bind(puppeteer);

  beforeAll(() => {
    jest.spyOn(puppeteer, 'launch').mockImplementation(async (options) => {
      const browser: Browser = await realLaunch(options);
      const newPage = browser.newPage.bind(browser);
      browser.newPage = async () => {
        const page: Page = await newPage();
        await page.setRequestInterception(true);
        page.on('request', (req) => {
          if (req.url().startsWith('https://fonts.googleapis.com/')) void req.respond({ contentType: 'text/css', body: STUB_FONT_CSS });
          else if (!req.url().startsWith('https://fonts.gstatic.com/')) void req.continue();
          // fonts.gstatic.com: never answered
        });
        const setContent = page.setContent.bind(page);
        // Return only once the font download has started, so the stall is in effect when the PDF prints.
        page.setContent = async (html, opts) => {
          await setContent(html, opts);
          await page.waitForFunction(() => document.fonts.status === 'loading', { timeout: 5000 });
        };
        return page;
      };
      return browser;
    });
  });

  afterAll(() => jest.restoreAllMocks());

  it('returns a PDF instead of timing out', async () => {
    const started = Date.now();
    const pdf = await renderPdfBuffer({ email: 'jane@example.com', firstName: 'Jane', lastName: 'Doe' });

    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(Date.now() - started).toBeLessThan(20000);
  }, 40000);
});
