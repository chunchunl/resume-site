import type { CaseContent } from '../types';

export const eventDeskTitle = 'Event Desk｜開源活動 FAQ';
export const eventDeskSummary = '把活動公告做成可查證的問答。答得出來就附原文，公告沒寫就不猜。';
export const eventDeskLinks = [
  { label: 'GitHub 原始碼、試玩入口與使用指南', href: 'https://github.com/chunchunl/event-desk-demo' },
];

export function buildCase(): CaseContent {
  return {
    slug: 'event-desk',
    lang: 'zh-TW',
    order: 3.5,
    title: eventDeskTitle,
    summary: eventDeskSummary,
    period: '2026-12',
    role: '個人開源專案；問題設計、介面、問答流程與驗證',
    tech: ['React', 'Cloudflare Workers', 'Workers AI'],
    maturity: 'MIT 授權開源；展示版已部署，不即時呼叫模型',
    links: eventDeskLinks,
    sections: [
      {
        heading: '別人可以怎麼用？',
        paragraphs: [
          '社團或活動主辦人可以替換範例公告和比對詞，做成自己的 FAQ。訪客可以回查原文，不必在幾份公告之間來回翻。',
          '這個獨立專案使用虛構資料，不處理報名、付款或驗票。',
        ],
      },
      {
        heading: '怎麼讓回答有依據？',
        paragraphs: [
          '先找出可能相關的段落。模型模式下，只讓模型回傳段落 ID 或表示找不到。後端會驗證 ID 在本次候選裡，再從公告取出原文顯示。',
          '即使找到了相關段落，也不一定有答案。例如公告有退費規則，仍不能用它推測票券能否轉讓。',
        ],
      },
    ],
    results: [
      '在公開展示版驗證晚到問題附報到須知、票券轉讓問題顯示資料不足。',
      '另以 Cloudflare 官方 Playground 測試模型的選文與拒答。模型測試與公開展示是分開的。',
    ],
    faq: [
      { question: '可以換成自己的活動公告嗎？', answer: '可以。從 GitHub 取得程式後，可手動替換公告段落和比對詞，並用自己的範例題驗證。' },
      { question: '線上試玩會即時呼叫 AI 嗎？', answer: '不會。公開頁是規則比對展示；模型程式和 Playground 測試方式在 GitHub。' },
      { question: '可以直接用來收報名嗎？', answer: '不能。Event Desk 是公告問答，不收報名、不處理付款或驗票。' },
    ],
    aiNote: '利用 AI 協助實作與測試，將引用檢查寫成程式規則，並把展示版和模型驗證分開記錄。',
  };
}
