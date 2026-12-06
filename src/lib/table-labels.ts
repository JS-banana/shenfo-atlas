function decodeBasicEntities(value: string): string {
  return value
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

function escapeAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function stripTags(html: string): string {
  return decodeBasicEntities(html.replace(/<[^>]+>/g, ""))
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * 构建期给 Markdown 渲染出的每个表格单元格写入 data-label（对应表头名），
 * 让窄屏可以通过 CSS ::before 展示列标题而不必横向滚动。
 */
export function addTableLabels(html: string): string {
  return html.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (tableHtml) => {
    const theadMatch = tableHtml.match(/<thead\b[^>]*>([\s\S]*?)<\/thead>/i);
    if (!theadMatch) return tableHtml;

    const firstRowMatch = theadMatch[1].match(/<tr\b[^>]*>([\s\S]*?)<\/tr>/i);
    if (!firstRowMatch) return tableHtml;

    const headers: string[] = [];
    for (const match of firstRowMatch[1].matchAll(
      /<th\b[^>]*>([\s\S]*?)<\/th>/gi,
    )) {
      headers.push(stripTags(match[1]));
    }
    if (headers.length === 0) return tableHtml;

    return tableHtml.replace(/<tbody\b[^>]*>[\s\S]*?<\/tbody>/gi, (tbodyHtml) =>
      tbodyHtml.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (rowHtml) => {
        let columnIndex = 0;
        return rowHtml.replace(/<td\b([^>]*)>/gi, (fullTag, attrs: string) => {
          const label = headers[columnIndex++];
          if (!label || /\bdata-label=/i.test(attrs)) return fullTag;
          return `<td${attrs} data-label="${escapeAttr(label)}">`;
        });
      }),
    );
  });
}
