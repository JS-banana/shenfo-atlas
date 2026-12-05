type Group = {
  id: string;
  data: { name: string; members: { deity_id?: string }[] };
};

export function groupsForDeity(
  groups: Group[],
  id: string,
  existingNames: string[],
) {
  const related = groups.filter(({ data }) =>
    data.members.some((member) => member.deity_id === id),
  );
  // 成员关系来自组合数据，条目原有的名称和括注保留作链接文字。
  const mentions = existingNames.map((name) => ({
    name,
    id: related.find(
      ({ data }) => name === data.name || name.startsWith(`${data.name}（`),
    )?.id,
  }));
  for (const group of related) {
    if (!mentions.some((mention) => mention.id === group.id)) {
      mentions.push({ id: group.id, name: group.data.name });
    }
  }
  return mentions;
}

// 在静态路由构建时解析本次加载的条目，包括内容缓存中已有的引用。
export function requireDeity<T>(
  entries: ReadonlyMap<string, T>,
  id: string,
  field: string,
) {
  const entry = entries.get(id);
  if (!entry) throw new Error(`${field} 的 deity_id 指向不存在的条目 ${id}`);
  return entry;
}
