import { cleanHtml } from "@/lib/sanitize";

export default function ArticleContent({ content }: { content: string }) {
  const html = cleanHtml(content);
  if (!html.trim()) return null;
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
