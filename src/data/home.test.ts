import { describe, expect, it } from 'vitest';
import { formatNumber } from '../lib/format';
import { rewardStatusLabel } from '../lib/status';
import { facts, type Facts } from './facts';
import { buildHome } from './home';
import { site, type Site } from './site';

/** 兩組假事實：每個欄位的值都不同，也都不同於正式的事實。 */
const factsA: Facts = {
  eventPlatform: { status: 'launched', backendTests: 611, frontendTests: 322, loadTestRequests: 2455, e2eIssuesFixed: 13 },
  rewardSystem: { status: 'testing', milestoneVisits: 120 },
  rag: facts.rag,
  inventory: { alignmentMeetings: 7, gapItems: 38 },
};

const factsB: Facts = {
  eventPlatform: { status: 'launched', backendTests: 733, frontendTests: 288, loadTestRequests: 3566, e2eIssuesFixed: 27 },
  rewardSystem: { status: 'launched', milestoneVisits: 150 },
  rag: facts.rag,
  inventory: { alignmentMeetings: 9, gapItems: 43 },
};

/** 兩個公開連結都有值的假身分資料；LinkedIn 用虛構網址。 */
const fullSite: Site = {
  ...site,
  links: { github: 'https://github.com/example-user', linkedin: 'https://www.linkedin.com/in/example-user/' },
};

/** 一組事實在頁面上會出現的寫法。 */
function formattedValues(facts: Facts): string[] {
  return [
    `${formatNumber(facts.eventPlatform.backendTests)} 項`,
    `${formatNumber(facts.eventPlatform.frontendTests)} 項`,
    `${formatNumber(facts.eventPlatform.loadTestRequests)} 個請求`,
    `修正 ${formatNumber(facts.eventPlatform.e2eIssuesFixed)} 個`,
    `前 ${formatNumber(facts.inventory.alignmentMeetings)} 場`,
    `${formatNumber(facts.inventory.gapItems)} 項落差`,
    rewardStatusLabel(facts.rewardSystem.status, 'zh-TW'),
    `每累積 ${formatNumber(facts.rewardSystem.milestoneVisits)} 次`,
  ];
}

/** 一組事實的數值本身（不帶單位），用來確認另一份輸出完全沒有它。 */
function rawValues(facts: Facts): string[] {
  return [
    formatNumber(facts.eventPlatform.backendTests),
    formatNumber(facts.eventPlatform.frontendTests),
    formatNumber(facts.eventPlatform.loadTestRequests),
    String(facts.eventPlatform.loadTestRequests),
    formatNumber(facts.eventPlatform.e2eIssuesFixed),
    `前 ${formatNumber(facts.inventory.alignmentMeetings)} 場`,
    `${formatNumber(facts.inventory.gapItems)} 項落差`,
    rewardStatusLabel(facts.rewardSystem.status, 'zh-TW'),
    formatNumber(facts.rewardSystem.milestoneVisits),
  ];
}

/** 取出內容物件裡全部的字串。 */
function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value !== null && typeof value === 'object') return Object.values(value).flatMap(collectStrings);
  return [];
}

const fullText = (value: unknown): string => collectStrings(value).join('\n');

describe('buildHome', () => {
  it('buildHome 數字跟著 facts 變', () => {
    const textA = fullText(buildHome(factsA, fullSite));
    const textB = fullText(buildHome(factsB, fullSite));

    for (const value of formattedValues(factsA)) expect(textA, `A 應含「${value}」`).toContain(value);
    for (const value of rawValues(factsB)) expect(textA, `A 不應含「${value}」`).not.toContain(value);

    for (const value of formattedValues(factsB)) expect(textB, `B 應含「${value}」`).toContain(value);
    for (const value of rawValues(factsA)) expect(textB, `B 不應含「${value}」`).not.toContain(value);
  });

  it('buildHome 庫存系統寫明責任', () => {
    const home = buildHome(factsA, fullSite);

    const inventory = home.cases[2];
    expect(inventory?.summary).toContain('以 Figma 規劃操作介面');
    expect(inventory?.role).toContain('程式由其他工程師實作');
  });

  it('buildHome 卡片順序與連結', () => {
    const { cases } = buildHome(factsA, fullSite);

    expect(cases.map((card) => card.href)).toEqual([
      '/work/event-ticketing-platform/',
      '/work/member-milestone-rewards/',
      '/work/inventory-system-planning/',
    ]);
    expect(cases.map((card) => card.title)).toEqual([
      '活動報名與驗票平台',
      '會員運動里程碑獎勵系統',
      '庫存管理系統規劃',
    ]);
  });

  it('buildHome 每張卡有一句話、角色、技術與 2～3 個結果', () => {
    for (const card of buildHome(factsA, fullSite).cases) {
      expect(card.summary.trim(), card.title).not.toBe('');
      expect(card.role.trim(), card.title).not.toBe('');
      expect(card.tech.length, card.title).toBeGreaterThan(0);
      expect(card.results.length, card.title).toBeGreaterThanOrEqual(2);
      expect(card.results.length, card.title).toBeLessThanOrEqual(3);
    }
  });

  it('buildHome 只有獎勵系統卡帶狀態與 reward-system 標記', () => {
    const [eventCard, rewardCard, inventoryCard] = buildHome(factsA, fullSite).cases;

    expect(rewardCard?.section).toBe('reward-system');
    expect(rewardCard?.status).toBe(rewardStatusLabel('testing', 'zh-TW'));
    expect(buildHome(factsB, fullSite).cases[1]?.status).toBe(rewardStatusLabel('launched', 'zh-TW'));
    expect(eventCard?.section).toBeUndefined();
    expect(eventCard?.status).toBeUndefined();
    expect(inventoryCard?.section).toBeUndefined();
    expect(inventoryCard?.status).toBeUndefined();
  });

  it('buildHome 測試中的獎勵系統卡不含「已上線」、日期與版本號', () => {
    const text = fullText(buildHome(factsA, fullSite).cases[1]);

    expect(text).not.toContain('已上線');
    expect(text).not.toMatch(/\d{4}\s*[-/.年]\s*\d{1,2}/);
    expect(text).not.toMatch(/\d+\.\d+\.\d+\.\d+/);
  });

  it('buildHome 第一屏：姓名、職稱、副標、產品與設計介紹與操作連結', () => {
    const { hero } = buildHome(factsA, fullSite);

    expect(hero.name).toBe('林昱均');
    expect(hero.alternateName).toBe('Erica Lin');
    expect(hero.jobTitle).toBe('產品導向前端工程師');
    expect(hero.tagline).toBe('把業務需求做成可上線的系統｜具視覺設計背景');
    expect(hero.intro).toContain('具視覺設計背景');
    expect(hero.intro).toContain('獨立開發並部署活動報名與驗票平台');
    expect(hero.intro).toContain('會員運動里程碑獎勵系統（核心功能完成，測試中）');
    expect(hero.intro).not.toMatch(/AI|RAG/);
    expect(buildHome(factsB, fullSite).hero.intro).toContain('會員運動里程碑獎勵系統（已上線）');
    const testingEvent = { ...factsA, eventPlatform: { ...factsA.eventPlatform, status: 'testing' as const } };
    expect(buildHome(testingEvent, fullSite).hero.intro).not.toContain('並部署');
    expect(hero.actions).toEqual([
      { label: '合作洽詢', href: '/services/' },
      { label: '求職履歷', href: '/resume/' },
      { label: '下載 PDF 履歷', href: '/resume.pdf' },
    ]);
    expect(hero.links).toEqual([
      { label: 'GitHub', href: fullSite.links.github },
      { label: 'LinkedIn', href: fullSite.links.linkedin },
    ]);
  });

  it('buildHome 我怎麼工作有三點', () => {
    const { howIWork } = buildHome(factsA, fullSite);

    expect(howIWork).toHaveLength(3);
    for (const item of howIWork) {
      expect(item.title.trim()).not.toBe('');
      expect(item.description.trim()).not.toBe('');
    }
  });

  it('buildHome 聯絡區塊：兩個信箱各有標籤，另放 LinkedIn', () => {
    const { contact } = buildHome(factsA, fullSite);

    expect(contact.emails).toEqual([
      { label: '接案洽詢', address: fullSite.contactEmails.work },
      { label: '求職聯絡', address: fullSite.contactEmails.jobs },
    ]);
    expect(contact.links).toEqual([{ label: 'LinkedIn', href: fullSite.links.linkedin }]);
    expect(contact.description).toContain('分別');
  });

  it('buildHome 聯絡說明提醒可以複製信箱', () => {
    // 電腦沒有設定郵件程式時，點 mailto: 連結不會有反應；提醒訪客可以複製信箱自己寄。
    const hint = '點選信箱會開啟預設的郵件程式；若無反應，請複製信箱位址後自行寄送。';

    // 整句比對：提醒接在原本的說明後面、只出現一次。
    expect(buildHome(factsA, fullSite).contact.description).toBe(`接案洽詢與求職聯繫，請分別來信至下列信箱。${hint}`);
    const oneEmail = buildHome(factsA, { ...fullSite, contactEmails: { work: null, jobs: fullSite.contactEmails.jobs } });
    expect(oneEmail.contact.description).toBe(`請來信至下列信箱。${hint}`);
    // 沒有任何信箱時，不提信箱。
    const noEmail = buildHome(factsA, { ...fullSite, contactEmails: { work: null, jobs: null } });
    expect(noEmail.contact.description).not.toContain(hint);
  });

  it('buildHome 連結或信箱為 null 時不輸出那一個', () => {
    const home = buildHome(factsA, {
      ...fullSite,
      links: { github: fullSite.links.github, linkedin: null },
      contactEmails: { work: null, jobs: fullSite.contactEmails.jobs },
    });

    expect(home.hero.links).toEqual([{ label: 'GitHub', href: fullSite.links.github }]);
    expect(home.contact.emails).toEqual([{ label: '求職聯絡', address: fullSite.contactEmails.jobs }]);
    expect(home.contact.links).toEqual([]);
    // 只剩一個信箱時，說明文字不能再寫「分別來信」。
    expect(home.contact.description).not.toContain('分別');
    expect(JSON.stringify(home)).not.toContain('null');
  });

  it('buildHome 其他作品呈現開源 FAQ 與個人 AI 知識平台', () => {
    expect(buildHome(factsA, fullSite).otherWork).toEqual([
      { title: 'Event Desk｜開源活動 FAQ', description: '把活動公告做成可查證的問答。答得出來就附原文，公告沒寫就不猜。', href: '/work/event-desk/' },
      {
        title: '個人 AI 知識平台（RAG）',
        description: '運用檢索增強生成，支援以自然語言查詢個人工作筆記。',
        href: '/work/personal-rag-knowledge-platform/',
      },
    ]);
  });

  it('buildHome 文案不用破折號，也不寫延後公開的內容', () => {
    const text = fullText(buildHome(factsA, fullSite));

    expect(text).not.toMatch(/[—─]|--/);
    expect(text).not.toContain('我們');
    expect(text).not.toMatch(/打造|賦能|不只是/);
    // 回應時間百分比與平行連線數還沒進事實檔，首頁不寫。
    expect(text).not.toMatch(/\d\s*%|％|平行連線|回應時間/);
  });

  it('buildHome 每段文字不超過 3 句', () => {
    for (const paragraph of collectStrings(buildHome(factsA, fullSite))) {
      const sentences = paragraph.split(/[。！？]/).filter((part) => part.trim() !== '');
      expect(sentences.length, paragraph).toBeLessThanOrEqual(3);
    }
  });
});
