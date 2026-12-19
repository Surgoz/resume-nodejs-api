/**
 * Tests for services/createPDF.ts's pageRender — pure HTML-building
 * function, no Puppeteer involved, so it's safe/fast to test directly.
 *
 * Also covers issue #154 (see bottom describe block) — createCV's
 * executable-path resolution for Puppeteer's Chrome/Chromium launch.
 */

import { pageRender, createCV, renderPdfBuffer } from '@/services/createPDF';
import { cvFilename } from '@/services/createPDF.ats';
import puppeteer from 'puppeteer';

describe('pageRender', () => {
  it.each(['classic', 'modern'] as const)('sets a localized document title for the %s PDF (#544)', (theme) => {
    const candidate = { email: 'test@example.com', firstName: 'John', lastName: 'Doe' };
    for (const [lang, title] of [['vi', 'Sơ yếu lý lịch'], ['en', 'Curriculum vitae']] as const) {
      const { html } = pageRender(candidate, theme, lang);
      const head = html.split('</head>')[0];
      expect(head).toContain(`<title>${title}</title>`);
      expect(head).not.toContain('rel="icon"');
      expect(head).not.toContain('normalize.min.css');
    }
  });

  it('renders career and careerGoal into the PDF content (issue #87)', () => {
    const { html } = pageRender({
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      generalInformation: {
        career: 'Backend Developer',
        careerGoal: 'Trở thành Tech Lead trong 3 năm tới',
        personalSkills: [],
        professionalSkills: [],
      },
    });

    expect(html).toContain('Backend Developer');
    expect(html).toContain('Trở thành Tech Lead trong 3 năm tới');
    // _boxContent() uppercases its title heading — match the real output.
    expect(html).toContain('ĐỊNH HƯỚNG NGHỀ NGHIỆP');
  });

  it('omits the career box entirely when both fields are empty', () => {
    const { html } = pageRender({
      email: 'test@example.com',
      firstName: 'Jane',
      lastName: 'Doe',
      generalInformation: {
        career: '',
        careerGoal: '',
        personalSkills: [],
        professionalSkills: [],
      },
    });

    expect(html).not.toContain('ĐỊNH HƯỚNG NGHỀ NGHIỆP');
  });

  it('renders only whichever of career/careerGoal is present', () => {
    const { html } = pageRender({
      email: 'test@example.com',
      firstName: 'Jane',
      lastName: 'Doe',
      generalInformation: {
        career: 'QA Engineer',
        careerGoal: '',
        personalSkills: [],
        professionalSkills: [],
      },
    });

    expect(html).toContain('QA Engineer');
    expect(html).toContain('ĐỊNH HƯỚNG NGHỀ NGHIỆP');
    expect(html).not.toContain('Mục tiêu nghề nghiệp');
  });

  it('builds a well-formed head: escaped name as title, normalize.css as its own link', () => {
    const { html } = pageRender({ email: 'test@example.com', firstName: 'Jane', lastName: '<Doe>' });

    expect(html).toContain('<title>Jane &lt;Doe&gt; CV</title>');
    expect(html).toMatch(/<\/title>\s*<link rel="stylesheet" href="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/normalize\//);
    expect(html).not.toContain('href="/>');
  });
});

describe('formatDate padding regression (doctrine/standards/pdf-export-standard.md rule 4)', () => {
  it('zero-pads September (month 9) as "09/YYYY", not "9/YYYY"', () => {
    const septemberStart = new Date(2024, 8, 1).getTime(); // month index 8 = September
    const { html } = pageRender({
      email: 'test@example.com',
      firstName: 'Jane',
      lastName: 'Doe',
      experiences: [
        {
          company: 'Acme',
          position: 'Engineer',
          startDate: septemberStart,
          endDate: null,
          isCurrent: true,
          description: '',
        },
      ],
    });

    expect(html).toContain('<div class="time">09/2024</div>');
  });

  it('still renders double-digit months correctly (e.g. December)', () => {
    const decemberStart = new Date(2024, 11, 1).getTime();
    const { html } = pageRender({
      email: 'test@example.com',
      firstName: 'Jane',
      lastName: 'Doe',
      experiences: [
        {
          company: 'Acme',
          position: 'Engineer',
          startDate: decemberStart,
          endDate: null,
          isCurrent: true,
          description: '',
        },
      ],
    });

    expect(html).toContain('<div class="time">12/2024</div>');
  });
});

describe('getSkills rendering regression (issue #188)', () => {
  it("renders an experience entry's skills when present", () => {
    const { html } = pageRender({
      email: 'test@example.com',
      firstName: 'Jane',
      lastName: 'Doe',
      experiences: [
        {
          company: 'Acme',
          position: 'Engineer',
          startDate: new Date(2023, 0, 1).getTime(),
          endDate: null,
          isCurrent: true,
          description: '',
          skills: ['Node.js', 'TypeScript'],
        },
      ],
    });

    expect(html).toContain('<div class="skills">Node.js, TypeScript</div>');
  });

  it('renders no skills div when the entry has no skills', () => {
    const { html } = pageRender({
      email: 'test@example.com',
      firstName: 'Jane',
      lastName: 'Doe',
      experiences: [
        {
          company: 'Acme',
          position: 'Engineer',
          startDate: new Date(2023, 0, 1).getTime(),
          endDate: null,
          isCurrent: true,
          description: '',
          skills: [],
        },
      ],
    });

    expect(html).not.toContain('class="skills"');
  });
});

// Puppeteer's own `launch()` is mocked out entirely — no real browser is
// spawned, keeping this fast/safe to run anywhere (no Chrome install
// required in the test environment). Only the executablePath resolution
// logic (the part issue #154 is about) is under test.
jest.mock('puppeteer', () => ({ launch: jest.fn() }));

function createFakeBrowser() {
  return {
    newPage: jest.fn().mockResolvedValue({
      setContent: jest.fn().mockResolvedValue(undefined),
      waitForFunction: jest.fn().mockResolvedValue(undefined),
      pdf: jest.fn().mockResolvedValue(Buffer.from('fake-pdf-bytes')),
    }),
    close: jest.fn().mockResolvedValue(undefined),
  };
}

function createFakeRes() {
  const res = { contentType: jest.fn(), send: jest.fn(), status: jest.fn(), setHeader: jest.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe('createCV executablePath resolution (issue #154)', () => {
  const ORIGINAL_ENV = process.env['PUPPETEER_EXECUTABLE_PATH'];

  afterEach(() => {
    if (ORIGINAL_ENV === undefined) delete process.env['PUPPETEER_EXECUTABLE_PATH'];
    else process.env['PUPPETEER_EXECUTABLE_PATH'] = ORIGINAL_ENV;
    jest.clearAllMocks();
  });

  it('launches with no hardcoded executablePath when PUPPETEER_EXECUTABLE_PATH is unset (Puppeteer resolves its own bundled Chromium)', async () => {
    delete process.env['PUPPETEER_EXECUTABLE_PATH'];
    (puppeteer.launch as jest.Mock).mockResolvedValue(createFakeBrowser());

    await createCV({ email: 'a@b.com' }, createFakeRes() as any);

    expect(puppeteer.launch).toHaveBeenCalledWith(expect.not.objectContaining({ executablePath: expect.anything() }));
  });

  it('launches with the given executablePath when PUPPETEER_EXECUTABLE_PATH is set (CI/Docker override)', async () => {
    process.env['PUPPETEER_EXECUTABLE_PATH'] = '/usr/bin/chromium';
    (puppeteer.launch as jest.Mock).mockResolvedValue(createFakeBrowser());

    await createCV({ email: 'a@b.com' }, createFakeRes() as any);

    expect(puppeteer.launch).toHaveBeenCalledWith(expect.objectContaining({ executablePath: '/usr/bin/chromium' }));
  });
});

describe('Puppeteer launch args (issue #225 — Render free-tier /dev/shm crash)', () => {
  afterEach(() => jest.clearAllMocks());

  it('createCV passes --disable-dev-shm-usage alongside the existing sandbox flags', async () => {
    (puppeteer.launch as jest.Mock).mockResolvedValue(createFakeBrowser());

    await createCV({ email: 'a@b.com' }, createFakeRes() as any);

    expect(puppeteer.launch).toHaveBeenCalledWith(
      expect.objectContaining({ args: expect.arrayContaining(['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']) }),
    );
  });

  it('renderPdfBuffer passes --disable-dev-shm-usage alongside the existing sandbox flags', async () => {
    (puppeteer.launch as jest.Mock).mockResolvedValue(createFakeBrowser());

    await renderPdfBuffer({ email: 'a@b.com' });

    expect(puppeteer.launch).toHaveBeenCalledWith(
      expect.objectContaining({ args: expect.arrayContaining(['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']) }),
    );
  });
});

describe('createCV failure handling (issue #225)', () => {
  afterEach(() => jest.clearAllMocks());

  // The failure propagates to errorsMiddleware, which logs it and answers with the error envelope.
  it('closes the browser and rethrows when rendering fails after launch, writing no response', async () => {
    const browser = createFakeBrowser();
    browser.newPage.mockRejectedValue(new Error('Target closed'));
    (puppeteer.launch as jest.Mock).mockResolvedValue(browser);
    const res = createFakeRes();

    await expect(createCV({ email: 'a@b.com' }, res as any)).rejects.toThrow('Target closed');

    expect(browser.close).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.send).not.toHaveBeenCalled();
  });

  it('rethrows the launch error when Chromium fails to start', async () => {
    (puppeteer.launch as jest.Mock).mockRejectedValue(new Error('Failed to launch the browser process'));
    const res = createFakeRes();

    await expect(createCV({ email: 'a@b.com' }, res as any)).rejects.toThrow('Failed to launch the browser process');
    expect(res.status).not.toHaveBeenCalled();
  });
});

describe('font wait', () => {
  afterEach(() => jest.clearAllMocks());

  it.each([
    ['createCV', (res: ReturnType<typeof createFakeRes>) => createCV({ email: 'a@b.com' }, res as any)],
    ['renderPdfBuffer', () => renderPdfBuffer({ email: 'a@b.com' } as any)],
  ])('%s still prints when the web-font wait times out', async (_name, render) => {
    const browser = createFakeBrowser();
    (puppeteer.launch as jest.Mock).mockResolvedValue(browser);
    const page = await browser.newPage();
    page.waitForFunction.mockRejectedValue(new Error('Waiting failed: 5000ms exceeded'));

    await render(createFakeRes());

    expect(page.waitForFunction).toHaveBeenCalledWith(expect.any(Function), { timeout: 5000 });
    expect(page.pdf).toHaveBeenCalledWith(expect.objectContaining({ waitForFonts: false }));
  });
});

describe('renderPdfBuffer failure handling (issue #225)', () => {
  afterEach(() => jest.clearAllMocks());

  it('closes the browser and rethrows when rendering fails', async () => {
    const browser = createFakeBrowser();
    browser.newPage.mockRejectedValue(new Error('Target closed'));
    (puppeteer.launch as jest.Mock).mockResolvedValue(browser);

    await expect(renderPdfBuffer({ email: 'a@b.com' } as any)).rejects.toThrow('Target closed');
    expect(browser.close).toHaveBeenCalledTimes(1);
  });
});

describe('modern theme (issue #162)', () => {
  const sampleData = {
    email: 'test@example.com',
    firstName: 'Jane',
    lastName: 'Doe',
    generalInformation: {
      career: 'Backend Developer',
      personalSkills: [],
      professionalSkills: [],
    },
    experiences: [
      { company: 'Acme', position: 'Engineer', startDate: new Date(2024, 8, 1).getTime(), endDate: null, isCurrent: true, description: 'Built APIs', skills: ['Node.js'] },
    ],
  };

  it('defaults to the classic theme when no theme is passed (backward compatible)', () => {
    const { html: defaultHtml } = pageRender(sampleData);
    const { html: classicHtml } = pageRender(sampleData, 'classic');
    expect(defaultHtml).toBe(classicHtml);
  });

  it('renders the same content under the modern theme', () => {
    const { html } = pageRender(sampleData, 'modern');
    expect(html).toContain('Backend Developer');
    expect(html).toContain('Acme');
    expect(html).toContain('09/2024');
  });

  it('has zero letter-spacing anywhere in the generated CSS (pdf-export-standard.md rule 1)', () => {
    const { html } = pageRender(sampleData, 'modern');
    expect(html).not.toMatch(/letter-spacing/);
  });
});


describe('career break entries', () => {
  it('renders a career break with the localized label + type, not an empty position/company', () => {
    const { html } = pageRender({
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      experiences: [
        { position: '', company: '', startDate: 1600000000000, endDate: 1700000000000, isCurrent: false, description: '', isCareerBreak: true, careerBreakType: 'gapYear' },
      ],
    });
    expect(html).toContain('Nghỉ việc tạm thời');
    expect(html).toContain('Năm nghỉ (gap year)');
  });
});

describe('download filename', () => {
  afterEach(() => jest.clearAllMocks());

  it('createCV sends the classic PDF as an attachment named from cvFileName', async () => {
    (puppeteer.launch as jest.Mock).mockResolvedValue(createFakeBrowser());
    const res = createFakeRes();

    await createCV({ email: 'a@b.com', firstName: 'Đạt', lastName: 'Võ', cvFileName: 'Võ Đạt - CV 2026' }, res as any);

    expect(res.setHeader).toHaveBeenCalledWith('Content-Disposition', 'attachment; filename="Vo_Dat_CV_2026_VI.pdf"');
  });

  it('createCV falls back to <fullName>_<headline>_CV without cvFileName, never the email', async () => {
    (puppeteer.launch as jest.Mock).mockResolvedValue(createFakeBrowser());
    const res = createFakeRes();

    await createCV({ email: 'a@b.com', firstName: 'Đạt', lastName: 'Võ', generalInformation: { career: 'Backend Developer' } }, res as any, { lang: 'en' });

    expect(res.setHeader).toHaveBeenCalledWith('Content-Disposition', 'attachment; filename="Dat_Vo_Backend_Developer_CV_EN.pdf"');
  });
});

describe('cvFilename', () => {
  const content = { fullName: 'Võ Tấn Đạt', headline: 'Frontend Developer' };

  it.each([
    ['', 'vi', 'Vo_Tan_Dat_Frontend_Developer_CV_VI.pdf'],
    ['   ', 'en', 'Vo_Tan_Dat_Frontend_Developer_CV_EN.pdf'],
    ['Đạt CV', 'vi', 'Dat_CV_VI.pdf'],
    ['Đạt CV', 'en', 'Dat_CV_EN.pdf'],
    ['Dat CV_VI', 'vi', 'Dat_CV_VI.pdf'],
    ['dat cv en', 'vi', 'dat_cv_en.pdf'],
    ['Dat CV_Vi ', 'en', 'Dat_CV_Vi.pdf'],
    ['venv', 'en', 'venv_EN.pdf'],
    ['../../etc/passwd', 'vi', 'etc_passwd_VI.pdf'],
    ['a"; filename="evil.exe\r\nX-Injected: 1', 'vi', 'a_filename_evil_exe_X_Injected_1_VI.pdf'],
  ] as const)('maps cvFileName %p with lang %p to %p', (cvFileName, lang, expected) => {
    expect(cvFilename({ cvFileName, content, lang })).toBe(expected);
  });

  it('uses the requested extension', () => {
    expect(cvFilename({ cvFileName: 'my cv', content, lang: 'en' }, 'docx')).toBe('my_cv_EN.docx');
  });
});

describe('createCV never writes the PDF to disk (issue #383)', () => {
  afterEach(() => jest.clearAllMocks());

  it('renders to a buffer only — page.pdf gets no path, the buffer is sent', async () => {
    const browser = createFakeBrowser();
    (puppeteer.launch as jest.Mock).mockResolvedValue(browser);
    const res = createFakeRes();

    await createCV({ email: 'a@b.com' }, res as any);

    const page = await browser.newPage.mock.results[0]?.value;
    expect(page.pdf).toHaveBeenCalledWith(expect.not.objectContaining({ path: expect.anything() }));
    expect(res.send).toHaveBeenCalledWith(Buffer.from('fake-pdf-bytes'));
  });
});

describe('pageRender skills, language level and lang labels', () => {
  const record = {
    email: 'a@b.com',
    generalInformation: {
      mainSkills: [{ name: 'Vue' }],
      familiarSkills: [{ name: 'Go' }],
      professionalSkills: [{ name: 'Vue', exp: 3 }, { name: 'Node', exp: 2 }],
      personalSkills: [{ name: 'Teamwork' }],
      foreignLanguages: [
        { language: 'English', level: 'advanced' },
        { language: 'French', level: 'Fluent' },
        { language: 'German', level: '' },
      ],
    },
    educations: [{ school: 'HCMUS', major: 'CS', startDate: 1, endDate: 2, isCurrent: true, description: '' }],
  };

  it('prints main, familiar, then professional skills without the picked ones', () => {
    const { html } = pageRender(record, 'classic', 'en');
    expect(html).toContain('<li>Main skills: Vue</li>');
    expect(html).toContain('<li>Familiar skills: Go</li>');
    expect(html).toContain('<li>Professional skills: Node</li>');
    expect(html).toContain('<li>Personal skills: Teamwork</li>');
    expect(html.indexOf('Main skills')).toBeLessThan(html.indexOf('Familiar skills'));
    expect(html.indexOf('Familiar skills')).toBeLessThan(html.indexOf('Professional skills'));
  });

  it('prints a skill whose group is no longer listed under Other', () => {
    const { html } = pageRender(
      { generalInformation: { professionalSkillsGroup: ['Backend'], professionalSkills: [{ name: 'Node', exp: 1, group: 'Backend' }, { name: 'React', exp: 1, group: 'Frontend' }] } },
      'classic',
      'en',
    );
    expect(html).toContain('<li>Backend: Node</li>');
    expect(html).toContain('<li>Other: React</li>');
  });

  it('translates a known language level, keeps a legacy one, drops an empty one', () => {
    const en = pageRender(record, 'classic', 'en').html;
    expect(en).toContain('English (Advanced)');
    expect(en).toContain('French (Fluent)');
    expect(en).toMatch(/German\s*<\/li>/);
    expect(pageRender(record, 'classic', 'vi').html).toContain('English (Khá)');
  });

  it('has no Vietnamese labels for lang=en and keeps them for the default', () => {
    const en = pageRender(record, 'classic', 'en').html;
    expect(en).toContain('<html lang="en">');
    expect(en).toContain('SKILLS');
    expect(en).toContain('LANGUAGES');
    expect(en).toContain('School: HCMUS');
    expect(en).toContain('Present');
    expect(en).not.toMatch(/Kỹ năng|Ngoại ngữ|Học vấn|Trường|Hiện tại/);

    const vi = pageRender(record).html;
    expect(vi).toContain('<html lang="vi">');
    expect(vi).toContain('KỸ NĂNG');
    expect(vi).toContain('Kỹ năng chính: Vue');
    expect(vi).toContain('Trường: HCMUS');
  });
});

describe('pageRender lang=en with every section filled', () => {
  it('has no Vietnamese label anywhere', () => {
    const { html } = pageRender(
      {
        email: 'a@b.com',
        firstName: 'Jane',
        lastName: 'Roe',
        generalInformation: {
          career: 'Dev',
          careerGoal: 'Lead',
          mainSkills: [{ name: 'Vue' }],
          professionalSkills: [{ name: 'Node', exp: 2 }],
          personalSkills: [{ name: 'Teamwork' }],
          foreignLanguages: [{ language: 'English', level: 'expert' }],
        },
        experiences: [
          { company: 'Acme', position: 'Dev', startDate: 1, endDate: 2, isCurrent: true, description: 'x' },
          { company: '', position: '', startDate: 1, endDate: 2, isCurrent: false, description: '', isCareerBreak: true, careerBreakType: 'travel' },
        ],
        projects: [{ name: 'P', position: 'Dev', startDate: 1, endDate: 2, isWorking: true, description: 'x' }],
        educations: [{ school: 'HCMUS', major: 'CS', startDate: 1, endDate: 2, isCurrent: false, description: '' }],
        awards: [{ name: 'A', organization: 'Org', issueDate: 1, description: '' }],
        certificates: [{ name: 'C', organization: 'Org', startDate: 1, endDate: 2, isNoExpiration: false, description: '' }],
        references: [{ fullName: 'An', position: 'CTO', company: 'Acme', phone: '1' }],
      },
      'classic',
      'en',
    );
    for (const heading of ['CAREER ORIENTATION', 'SKILLS', 'EXPERIENCE', 'PROJECTS', 'EDUCATION', 'AWARDS', 'CERTIFICATIONS', 'LANGUAGES', 'REFERENCES']) expect(html).toContain(heading);
    expect(html).toContain('Career break');
    expect(html).toContain('Company: Acme');
    expect(html).not.toMatch(/[À-ỹ]/);
  });
});
