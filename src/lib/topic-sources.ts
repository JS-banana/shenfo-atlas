/** 只收起 Markdown 段尾成串的文献链接，不动句子中的链接或站内跳转。 */
export function groupTopicSources(html: string): string {
  let index = 0;
  return html.replace(
    /(?:[\s、]*<a href="https?:\/\/[^"<>]+">[^<>]+<\/a>)+(?=\s*<\/(?:p|li|td)>)/g,
    (tail) => {
      const links = tail.match(/<a [^>]+>[^<>]+<\/a>/g);
      if (!links?.length) return tail;
      const id = `topic-sources-${++index}`;
      return `<button type="button" class="source-note" popovertarget="${id}" aria-label="查看本段出处，${links.length} 条">出处 ${links.length}</button><span popover="auto" id="${id}" class="source-list"><button type="button" popovertarget="${id}" popovertargetaction="hide">关闭</button><strong>本段出处</strong>${links.join("")}</span>`;
    },
  );
}
