const TOPIC_LABELS: Readonly<Record<string, string>> = {
  algo: '알고리즘',
  architecture: '아키텍처',
  collections: '컬렉션',
  csharp: 'C#',
  datastructure: '자료구조',
  db: 'DB',
  design: '설계',
  javascript: 'JavaScript',
  memory: '메모리',
  network: '네트워크',
  os: 'OS',
  search: '탐색',
  swe: 'SW 공학',
}

/** Display name for a topic tag. Unknown tags are shown as written. */
export const topicLabel = (topic: string): string => TOPIC_LABELS[topic] ?? topic
