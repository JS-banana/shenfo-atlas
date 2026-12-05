const linkStart =
  /!?\[(?:[^[\]\n]|\[[^[\]\n]*\])*\]\s*[([:]|<(?:[a-z][a-z\d+.-]*:[^<>\s]+|[^<>\s@]+@[^<>\s@]+)>/i;
const topicLink =
  /^\[([^[\]\n]+)\]\(\.\.\/topics\/([a-z0-9]+(?:-[a-z0-9]+)*)\.md\)/;

export type TopicLinkPart = string | { label: string; href: string };

export function hasMarkdownLink(text: string): boolean {
  return linkStart.test(text);
}

export function parseTopicLinks(
  text: string,
  topicIds: ReadonlySet<string>,
): TopicLinkPart[] {
  const parts: TopicLinkPart[] = [];
  let remaining = text;
  let start = remaining.search(linkStart);
  while (start !== -1) {
    const plain = remaining.slice(0, start);
    if (plain) parts.push(plain);
    remaining = remaining.slice(start);
    const link = remaining.match(topicLink);
    if (!link || plain.endsWith("[")) {
      throw new Error(`不支持的 Markdown 链接写法：${remaining}`);
    }
    const [syntax, label, id] = link;
    if (!topicIds.has(id)) {
      throw new Error(`行内链接指向不存在的专题：${id}`);
    }
    parts.push({ label, href: `/topics/${id}/` });
    remaining = remaining.slice(syntax.length);
    start = remaining.search(linkStart);
  }
  if (remaining) parts.push(remaining);
  return parts;
}
