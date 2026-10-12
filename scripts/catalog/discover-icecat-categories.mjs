const url = 'https://data.icecat.biz/export/freexml/EN/categories.xml';
const response = await fetch(url);
if (!response.ok) throw new Error(`Icecat categories: ${response.status}`);
const xml = await response.text();
const categories = [];
for (const match of xml.matchAll(
  /<Category[^>]*ID="([^"]+)"[\s\S]*?<Name[^>]*Value="([^"]+)"/gi
)) {
  if (/(fish|angl|tackle|lure|hook|outdoor|camp)/i.test(match[2])) {
    categories.push({ id: match[1], name: match[2] });
  }
}
console.log(JSON.stringify(categories, null, 2));
