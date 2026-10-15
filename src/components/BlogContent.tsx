import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function BlogContent({ content }: { content: string }) {
  // Older posts have blank lines between Markdown table rows.
  const markdown = content.replace(/(\|[^\n]*\|)[ \t]*\r?\n(?:[ \t]*\r?\n)+(?=[ \t]*\|)/g, '$1\n');

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => <h2 className="text-3xl md:text-4xl font-bold text-[#0047AB] mt-10 mb-5">{children}</h2>,
        h2: ({ children }) => <h2 className="text-2xl md:text-3xl font-bold text-[#0047AB] mt-8 mb-4">{children}</h2>,
        h3: ({ children }) => <h3 className="text-xl md:text-2xl font-bold text-[#0047AB] mt-6 mb-3">{children}</h3>,
        p: ({ children }) => <p className="text-gray-700 leading-relaxed mb-4">{children}</p>,
        ul: ({ children }) => <ul className="list-disc pl-6 mb-5 space-y-2 text-gray-700">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal pl-6 mb-5 space-y-2 text-gray-700">{children}</ol>,
        strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
        a: ({ children, href }) => <a href={href} className="text-[#0047AB] underline underline-offset-4 break-words hover:text-[#A855F7]">{children}</a>,
        blockquote: ({ children }) => <blockquote className="border-l-4 border-[#A855F7] pl-5 my-6 italic text-gray-600">{children}</blockquote>,
        table: ({ children }) => (
          <div className="my-7 overflow-hidden rounded-xl border border-gray-200">
            <div className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0047AB]" role="region" aria-label="Report data table; scroll horizontally to view all columns" tabIndex={0}>
              <table className="w-full min-w-[560px] border-collapse text-sm md:text-base leading-relaxed">{children}</table>
            </div>
          </div>
        ),
        thead: ({ children }) => <thead className="bg-[#0047AB] text-white">{children}</thead>,
        tbody: ({ children }) => <tbody className="divide-y divide-gray-200 [&>tr:nth-child(even)]:bg-blue-50/50">{children}</tbody>,
        th: ({ children, style }) => <th scope="col" style={style} className="px-5 py-4 text-left font-semibold align-top border-r border-white/20 last:border-r-0">{children}</th>,
        td: ({ children, style }) => <td style={style} className="px-5 py-4 text-gray-700 align-top border-r border-gray-200 last:border-r-0 tabular-nums">{children}</td>,
        hr: () => <hr className="my-8 border-gray-200" />,
      }}
    >
      {markdown}
    </ReactMarkdown>
  );
}
