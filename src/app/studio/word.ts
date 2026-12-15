import { strToU8, zipSync } from 'fflate';
import { lines, Resume } from './resume';

function xml(text:string) {
  return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\r?\n/g,'</w:t><w:br/><w:t xml:space="preserve">');
}

// Keep all content in the main document flow for text extraction.
export function documentFile(cv:Resume) {
  const body=lines(cv).map(({kind,text})=>{
    const size=kind==='name'?36:kind==='heading'?26:22;
    return `<w:p><w:pPr>${kind==='body'?'':'<w:keepNext/>'}
      <w:spacing w:before="${kind==='heading'?210:0}" w:after="90"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>
      ${kind==='body'?'':'<w:b/>'}<w:sz w:val="${size}"/></w:rPr>
      <w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`;
  }).join('');
  const schema='http://schemas.openxmlformats.org';
  const files=zipSync({
    '[Content_Types].xml':strToU8(`<Types xmlns="${schema}/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`),
    '_rels/.rels':strToU8(`<Relationships xmlns="${schema}/package/2006/relationships">
      <Relationship Id="rId1" Type="${schema}/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`),
    'word/document.xml':strToU8(`<w:document xmlns:w="${schema}/wordprocessingml/2006/main"><w:body>${body}
      <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="960" w:right="960" w:bottom="960" w:left="960" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>
      </w:body></w:document>`)
  });
  return new Blob([new Uint8Array(files)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
