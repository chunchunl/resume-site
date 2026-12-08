import * as cheerio from 'cheerio';
import { expect, it } from 'vitest';
import { eventDeskLinks } from '../../src/data/cases/zh-TW/event-desk';
import { normalizeText, readDist } from './helpers';

it('dist 開源活動 FAQ 可試玩並連到原始碼，且不宣稱線上呼叫模型', () => {
  const $ = cheerio.load(readDist('work/event-desk/index.html'));
  const links = $('main ul[aria-label="作品連結"] a').toArray();
  expect(links.map((element) => $(element).attr('href'))).toEqual(eventDeskLinks.map(({ href }) => href));
  expect(normalizeText($('main').text())).toContain('展示版已部署，不即時呼叫模型');
});
