import type { ComponentProps, ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import Image from "next/image";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { bundledLanguages, codeToTokens, type BundledLanguage } from "shiki";
import { articleUrl, remarkArticle } from "@/lib/blog/markdown";
import { CopyCode, ReportImage } from "./reading";
import { Flowchart } from "./diagram";

function Heading({ level, id, children }: { level: number; id?: string; children: ReactNode }) {
  const Tag = (["h1", "h2", "h3", "h4", "h5", "h6"] as const)[level - 1]!;
  return (
    <Tag id={id}>
      {children}
      {id && (
        <a href={"#" + id} aria-label="Link to this heading" className="ms-2">
          #
        </a>
      )}
    </Tag>
  );
}

async function CodeBlock({ code, name }: { code: string; name: string }) {
  const recognized = Object.hasOwn(bundledLanguages, name);
  const result =
    recognized && code.length <= 20000
      ? await codeToTokens(code, {
          lang: name as BundledLanguage,
          themes: { light: "light-plus", dark: "dark-plus" },
          defaultColor: false,
        }).catch(() => null)
      : null;
  return (
    <div data-report-code="" className="my-4 min-w-0 rounded-md border border-line bg-surface">
      <div
        data-report-code-tools=""
        className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2"
      >
        <span className="font-mono text-sm">{name || "Plain text"}</span>
        <CopyCode code={code} />
      </div>
      <pre tabIndex={0} aria-label={(name || "Plain text") + " code"}>
        <code>
          {result
            ? result.tokens.map((line, i) => (
                <span key={i}>
                  {line.map((token, j) => (
                    <span key={j} data-code-token="" style={token.htmlStyle}>
                      {token.content}
                    </span>
                  ))}
                  {"\n"}
                </span>
              ))
            : code}
        </code>
      </pre>
    </div>
  );
}

type Pre = ComponentProps<"pre"> & { node?: { children?: unknown[] } };
function renderPre({ node, children }: Pre) {
  const child = node?.children?.[0] as
    { properties?: { className?: string[] }; children?: { value?: string }[] } | undefined;
  if (!child) return <pre>{children}</pre>;
  const name =
    child.properties?.className?.find((value) => value.startsWith("language-"))?.slice(9) ?? "";
  const code =
    child.children
      ?.map((item) => item.value ?? "")
      .join("")
      .trimEnd() ?? "";
  if (name === "mermaid") {
    const chart = Flowchart({ value: code });
    if (chart) return chart;
  }
  return <CodeBlock code={code} name={name} />;
}

function Quote({
  children,
  node,
}: ComponentProps<"blockquote"> & { node?: { children?: unknown[] } }) {
  const paragraph = node?.children?.find(
    (child) => (child as { tagName?: string }).tagName === "p",
  ) as { children?: { value?: string }[] } | undefined;
  const marker = /^\[!(TIP|NOTE|WARNING|DANGER|INFO)\]/.exec(paragraph?.children?.[0]?.value ?? "");
  if (!marker) return <blockquote>{children}</blockquote>;
  const items = Array.isArray(children) ? [...children] : [children];
  const index = items.findIndex(
    (item) => typeof item === "object" && item !== null && "props" in item,
  );
  if (index >= 0) {
    const node = items[index] as { props: { children: ReactNode } };
    const body = Array.isArray(node.props.children)
      ? [...node.props.children]
      : [node.props.children];
    if (typeof body[0] === "string") body[0] = body[0].slice(marker[0].length).trimStart();
    items[index] = <p key="callout-body">{body}</p>;
  }
  return (
    <aside data-report-callout="" data-kind={marker[1]?.toLowerCase()} aria-label={marker[1]}>
      <p className="font-semibold">
        {marker[1]?.toLowerCase().replace(/^./, (initial) => initial.toUpperCase())}
      </p>
      {items}
    </aside>
  );
}

export function ArticleMarkdown({ markdown }: { markdown: string }) {
  return (
    <ReactMarkdown
      skipHtml
      remarkPlugins={[remarkGfm, remarkMath, remarkArticle]}
      rehypePlugins={[[rehypeKatex, { output: "mathml", trust: false, strict: "ignore" }]]}
      urlTransform={articleUrl}
      components={{
        h1: ({ id, children }) => (
          <Heading level={2} id={id}>
            {children}
          </Heading>
        ),
        h2: ({ id, children }) => (
          <Heading level={3} id={id}>
            {children}
          </Heading>
        ),
        h3: ({ id, children }) => (
          <Heading level={4} id={id}>
            {children}
          </Heading>
        ),
        h4: ({ id, children }) => (
          <Heading level={5} id={id}>
            {children}
          </Heading>
        ),
        h5: ({ id, children }) => (
          <Heading level={6} id={id}>
            {children}
          </Heading>
        ),
        h6: ({ id, children }) => (
          <Heading level={6} id={id}>
            {children}
          </Heading>
        ),
        a: ({ node: _, href, children, ...props }) =>
          href ? (
            <a href={href} {...props}>
              {children}
            </a>
          ) : (
            <span>{children}</span>
          ),
        img: ({ src, alt }) =>
          typeof src === "string" && src ? (
            alt ? (
              <ReportImage src={src} alt={alt} />
            ) : (
              <Image
                src={src}
                alt=""
                width={1000}
                height={600}
                unoptimized
                className="h-auto max-w-full"
              />
            )
          ) : (
            <span>{alt}</span>
          ),
        pre: renderPre,
        blockquote: Quote,
        table: ({ children }) => (
          <div
            className="my-4 overflow-x-auto"
            role="region"
            tabIndex={0}
            aria-label="Report table"
          >
            <table>{children}</table>
          </div>
        ),
      }}
    >
      {markdown}
    </ReactMarkdown>
  );
}
