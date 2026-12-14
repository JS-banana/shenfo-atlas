import { expect, test } from "vitest";
import { groupTopicSources } from "./topic-sources";

const a = '<a href="https://example.org/a?q=1&amp;v=2#page=3">图录</a>';
const b = '<a href="http://example.org/b">藏品</a>';

test("段尾、表格、列表的出处分开收起，保留原链接和次序", () => {
  const html = groupTopicSources(
    `<p>甲。 ${a}、${b}</p><td>乙${b}</td><li>丙${a} ${b}</li>`,
  );
  expect(html).toContain("出处 2</button>");
  expect(html).toContain(`${a}${b}</span></p>`);
  expect(html).toContain(`${b}</span></td>`);
  expect(html).toContain(`${a}${b}</span></li>`);
  for (const n of [1, 2, 3]) {
    expect(html).toContain(`popovertarget="topic-sources-${n}"`);
    expect(html).toContain(`id="topic-sources-${n}"`);
  }
});

test("保留行文中的外链、内链和非段尾链接", () => {
  const html = `<p>庙方的${a}有图。<a href="/deities/mile/">弥勒</a></p><h2>${b}</h2>`;
  expect(groupTopicSources(html)).toBe(html);
});
