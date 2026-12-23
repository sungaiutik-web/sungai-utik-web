import fs from "fs";
import path from "path";
import { markdownToHtml } from "../lib/markdown";

const file = path.join(process.cwd(), "data", "db.json");
const db = JSON.parse(fs.readFileSync(file, "utf8"));
let converted = 0;
for (const item of db.news.items as { content?: string }[]) {
  const content = item.content ?? "";
  if (content.trim() && !/<(p|h2|h3|ul|ol|table|blockquote|figure)[\s>]/i.test(content)) {
    item.content = markdownToHtml(content);
    converted += 1;
  }
}
fs.writeFileSync(file, JSON.stringify(db, null, 2) + "\n", "utf8");
console.log("converted", converted, "of", db.news.items.length);
