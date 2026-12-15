// A small, stored ZIP keeps Word export available offline without a CDN or server.
const encode = (value: string) => new TextEncoder().encode(value);
const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const office = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const rels = "http://schemas.openxmlformats.org/package/2006/relationships";

function crc32(bytes: Uint8Array) {
  let value = -1;
  for (const b of bytes) {
    value ^= b;
    for (let i = 0; i < 8; i++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  }
  return ~value >>> 0;
}

function zip(entries: [string, Uint8Array<ArrayBuffer>][]) {
  const parts: BlobPart[] = [];
  const index: BlobPart[] = [];
  let offset = 0, directoryLength = 0;
  for (const [path, data] of entries) {
    const name = encode(path);
    const head = new DataView(new ArrayBuffer(30));
    head.setUint32(0, 0x04034b50, true);
    head.setUint16(4, 20, true);
    head.setUint16(12, 33, true); // 1980-01-01
    head.setUint32(14, crc32(data), true);
    head.setUint32(18, data.length, true);
    head.setUint32(22, data.length, true);
    head.setUint16(26, name.length, true);
    parts.push(head.buffer, name, data);

    const item = new DataView(new ArrayBuffer(46));
    item.setUint32(0, 0x02014b50, true);
    item.setUint16(4, 20, true);
    new Uint8Array(item.buffer, 6, 26).set(new Uint8Array(head.buffer, 4));
    item.setUint32(42, offset, true);
    index.push(item.buffer, name);
    offset += 30 + name.length + data.length;
    directoryLength += 46 + name.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, directoryLength, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...index, end.buffer], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}

function paragraph(line: string) {
  const level = line.match(/^#{1,3} /)?.[0].length;
  const text = line.slice(level ?? 0).replace(/[^\t\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const format = level ? '<w:b/><w:sz w:val="'+(level === 2 ? 38 : 28)+'"/>' : '<w:sz w:val="22"/>';
  return '<w:p><w:pPr><w:spacing w:after="120"/></w:pPr><w:r><w:rPr>'+format+
    '</w:rPr><w:t xml:space="preserve">'+text+'</w:t></w:r></w:p>';
}

export type ManualImage = { data: string; name: string; width: number; height: number };
export function manualDocx(body: string, images: ManualImage[]) {
  const files: [string, Uint8Array<ArrayBuffer>][] = [];
  function add(path: string, source: string) { files.push([path,encode(xml + source)]); }
  add("[Content_Types].xml", '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
    '<Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>'+
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  add("_rels/.rels", '<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+office+'/officeDocument" Target="word/document.xml"/></Relationships>');
  let links = "";
  let content = body.split(/\r?\n/).map(paragraph).join("");
  images.forEach(({data, name, width, height}, i) => {
    const id = i+1;
    const path = "media/capture"+id+(data.startsWith("data:image/png;")?".png":".jpeg");
    files.push(["word/"+path,Uint8Array.from(atob(data.split(",")[1]), ch => ch.charCodeAt(0))]);
    links += `<Relationship Id="rId${id}" Type="${office}/image" Target="${path}"/>`;
    const scale = Math.min(9500, 5400000/width, 7200000/height);
    const dim = `cx="${Math.round(width*scale)}" cy="${Math.round(height*scale)}"`;
    content += paragraph(name)+`<w:p><w:r><w:drawing><wp:inline><wp:extent ${dim}/><wp:docPr id="${id}" name="Image ${id}"/>
    <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
    <pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="Image ${id}"/><pic:cNvPicPr/></pic:nvPicPr>
    <pic:blipFill><a:blip r:embed="rId${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
    <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${dim}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
    </pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
  });
  if (links) add("word/_rels/document.xml.rels", `<Relationships xmlns="${rels}">${links}</Relationships>`);
  add("word/document.xml", `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${office}"
    xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
    xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
    xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${content}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:bottom="1440" w:left="1440" w:right="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return zip(files);
}
