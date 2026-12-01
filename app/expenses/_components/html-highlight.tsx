import type { ReactNode } from "react";

/** 테마별 색은 globals.css 의 --code-* 변수 (라이트: GitHub Light / 다크: GitHub Dark) */
const COLOR = {
  text: "var(--code-text)",
  tag: "var(--code-tag)",
  attrName: "var(--code-attr)",
  attrValue: "var(--code-value)",
  punct: "var(--code-text)",
  entity: "var(--code-entity)",
};

const TAG_RE = /<(\/?)([A-Za-z][\w-]*)((?:\s+[^\s"'<>\/=]+(?:="[^"]*")?)*)\s*(\/?)>/g;
const ATTR_RE = /(\s+)([^\s"'<>\/=]+)(?:(=)("[^"]*"))?/g;
const ENTITY_RE = /(&[#\w]+;)/g;

function renderText(text: string, key: string): ReactNode {
  return text.split(ENTITY_RE).map((part, i) =>
    i % 2 === 1 ? (
      <span key={`${key}-${i}`} style={{ color: COLOR.entity }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function renderAttrs(attrs: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of attrs.matchAll(ATTR_RE)) {
    const [full, space, name, eq, value] = m;
    out.push(attrs.slice(last, m.index));
    out.push(
      space,
      <span key={`${key}-n${m.index}`} style={{ color: COLOR.attrName }}>
        {name}
      </span>,
    );
    if (eq) {
      out.push(
        <span key={`${key}-e${m.index}`} style={{ color: COLOR.punct }}>
          {eq}
        </span>,
        <span key={`${key}-v${m.index}`} style={{ color: COLOR.attrValue }}>
          {value}
        </span>,
      );
    }
    last = m.index + full.length;
  }
  out.push(attrs.slice(last));
  return out;
}

/** HTML 문자열을 현재 테마(GitHub Light/Dark)로 색칠해 보여줍니다. */
export default function HtmlHighlight({ code }: { code: string }) {
  const nodes: ReactNode[] = [];
  let last = 0;

  for (const m of code.matchAll(TAG_RE)) {
    const [full, slash, name, attrs, selfClose] = m;
    const k = String(m.index);
    if (m.index > last) nodes.push(renderText(code.slice(last, m.index), `t${k}`));
    nodes.push(
      <span key={`o${k}`} style={{ color: COLOR.punct }}>
        {"<"}
        {slash}
      </span>,
      <span key={`g${k}`} style={{ color: COLOR.tag }}>
        {name}
      </span>,
      ...renderAttrs(attrs, k),
      <span key={`c${k}`} style={{ color: COLOR.punct }}>
        {selfClose}
        {">"}
      </span>,
    );
    last = m.index + full.length;
  }
  if (last < code.length) nodes.push(renderText(code.slice(last), "tail"));

  return (
    <code
      className="m-0 block overflow-x-auto font-mono text-[12px] leading-relaxed whitespace-pre-wrap break-all"
      style={{ color: COLOR.text }}
    >
      {nodes}
    </code>
  );
}
