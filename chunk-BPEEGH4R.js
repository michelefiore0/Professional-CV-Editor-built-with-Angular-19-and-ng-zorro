import{p as n}from"./chunk-3N575DQA.js";import{b as o,c as s}from"./chunk-G4PATJD4.js";import"./chunk-U2SFXQY4.js";import"./chunk-EQDQRRRY.js";function w(r){return r.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\r?\n/g,'</w:t><w:br/><w:t xml:space="preserve">')}function d(r){let p=n(r).map(({kind:e,text:m})=>`<w:p><w:pPr>${e==="body"?"":"<w:keepNext/>"}
      <w:spacing w:before="${e==="heading"?210:0}" w:after="90"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>
      ${e==="body"?"":"<w:b/>"}<w:sz w:val="${e==="name"?36:e==="heading"?26:22}"/></w:rPr>
      <w:t xml:space="preserve">${w(m)}</w:t></w:r></w:p>`).join(""),t="http://schemas.openxmlformats.org",a=s({"[Content_Types].xml":o(`<Types xmlns="${t}/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`),"_rels/.rels":o(`<Relationships xmlns="${t}/package/2006/relationships">
      <Relationship Id="rId1" Type="${t}/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`),"word/document.xml":o(`<w:document xmlns:w="${t}/wordprocessingml/2006/main"><w:body>${p}
      <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="960" w:right="960" w:bottom="960" w:left="960" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>
      </w:body></w:document>`)});return new Blob([new Uint8Array(a)],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})}export{d as documentFile};
