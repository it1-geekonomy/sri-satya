"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import { cn } from "@/lib/cn";
import { CMS_RICH_CONTENT_CLASS } from "@/lib/cmsHtml";
import { useCmsDialog } from "./CmsDialogProvider";

type RichTextEditorProps = {
  id: string;
  value: string;
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  onChange: (html: string) => void;
};

type ToolbarBtnProps = {
  label: string;
  title: string;
  active?: boolean;
  disabled?: boolean;
  className?: string;
  onClick: () => void;
};

function ToolbarButton({
  label,
  title,
  active,
  disabled,
  className,
  onClick,
}: ToolbarBtnProps) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-xs px-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        active
          ? "bg-[#6b1720] text-white"
          : "text-[#202020] hover:bg-[#e8e8e3]",
        className,
      )}
    >
      {label}
    </button>
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Excel / Sheets often paste tables as tab-separated plain text. */
function plainTextToTableHtml(text: string): string | null {
  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!normalized.includes("\t")) return null;

  const rows = normalized.split("\n").filter((row) => row.length > 0);
  if (rows.length === 0) return null;

  const cells = rows.map((row) => row.split("\t"));
  const width = Math.max(...cells.map((row) => row.length));
  if (width < 2 && rows.length < 2) return null;

  const body = cells
    .map((row, rowIndex) => {
      const tag = rowIndex === 0 ? "th" : "td";
      const padded = Array.from({ length: width }, (_, index) => row[index] ?? "");
      return `<tr>${padded
        .map((cell) => `<${tag}><p>${escapeHtml(cell.trim())}</p></${tag}>`)
        .join("")}</tr>`;
    })
    .join("");

  return `<table><tbody>${body}</tbody></table>`;
}

const EDITOR_CONTENT_CLASS = [
  "min-h-[200px] max-h-[440px] overflow-auto p-3 font-45-light text-base leading-relaxed text-[#202020] focus:outline-none",
  "[&_.is-editor-empty:first-child::before]:pointer-events-none [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:text-[#8e8e8e] [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]",
  CMS_RICH_CONTENT_CLASS,
  "[&_.selectedCell]:bg-[#f3e8ea]",
].join(" ");

export function RichTextEditor({
  id,
  value,
  placeholder,
  disabled,
  hasError,
  onChange,
}: RichTextEditorProps) {
  const { prompt } = useCmsDialog();
  const [sourceMode, setSourceMode] = useState(false);
  const editorRef = useRef<Editor | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        link: {
          openOnClick: false,
          HTMLAttributes: {
            rel: "noopener noreferrer",
            target: "_blank",
          },
        },
      }),
      TableKit.configure({
        table: {
          resizable: false,
          HTMLAttributes: {
            class: "cms-table",
          },
        },
      }),
      Placeholder.configure({
        placeholder: placeholder ?? "Write content...",
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        id,
        class: EDITOR_CONTENT_CLASS,
      },
      handlePaste: (_view, event) => {
        const clipboard = event.clipboardData;
        if (!clipboard) return false;

        const html = clipboard.getData("text/html");
        if (/<table[\s>]/i.test(html)) return false;

        const tableHtml = plainTextToTableHtml(clipboard.getData("text/plain"));
        const current = editorRef.current;
        if (!tableHtml || !current) return false;

        event.preventDefault();
        current.chain().focus().insertContent(tableHtml).run();
        return true;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.isEmpty ? "" : ed.getHTML();
      onChange(html);
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  useEffect(() => {
    if (!editor || sourceMode) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if (current !== value) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value, sourceMode]);

  const handleLink = async () => {
    if (!editor || disabled || sourceMode) return;
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = await prompt({
      title: "Link URL",
      message: "Paste a full URL (https://) or leave empty to remove the link.",
      defaultValue: previousUrl ?? "",
      placeholder: "https://example.com",
      confirmLabel: "Apply",
    });
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const toggleSourceMode = () => {
    if (sourceMode && editor) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
    setSourceMode((prev) => !prev);
  };

  const toolsDisabled = Boolean(disabled || sourceMode || !editor);
  const inTable = Boolean(editor?.isActive("table"));

  return (
    <div
      className={cn(
        "mt-2 border bg-white transition-colors focus-within:border-[#202020]",
        hasError ? "border-[#6b1720]" : "border-[#d6d6d2]",
        disabled && "opacity-60",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-[#e5e5e2] bg-[#fafaf9] px-2 py-1.5">
        <div className="flex flex-wrap items-center gap-0.5">
          <ToolbarButton
            label="B"
            title="Bold"
            className="font-bold"
            active={editor?.isActive("bold")}
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          />
          <ToolbarButton
            label="I"
            title="Italic"
            className="italic"
            active={editor?.isActive("italic")}
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          />
          <ToolbarButton
            label="U"
            title="Underline"
            className="underline"
            active={editor?.isActive("underline")}
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
          />
          <ToolbarButton
            label="S"
            title="Strikethrough"
            className="line-through"
            active={editor?.isActive("strike")}
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().toggleStrike().run()}
          />

          <span aria-hidden="true" className="mx-1 h-4 w-px bg-[#d6d6d2]" />

          <ToolbarButton
            label="H2"
            title="Heading 2"
            className="font-55-roman"
            active={editor?.isActive("heading", { level: 2 })}
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          />
          <ToolbarButton
            label="H3"
            title="Heading 3"
            className="font-55-roman"
            active={editor?.isActive("heading", { level: 3 })}
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
          />
          <ToolbarButton
            label="P"
            title="Paragraph"
            className="font-55-roman"
            active={editor?.isActive("paragraph")}
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().setParagraph().run()}
          />

          <span aria-hidden="true" className="mx-1 h-4 w-px bg-[#d6d6d2]" />

          <ToolbarButton
            label="• List"
            title="Bullet list"
            className="font-55-roman"
            active={editor?.isActive("bulletList")}
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          />
          <ToolbarButton
            label="1. List"
            title="Ordered list"
            className="font-55-roman"
            active={editor?.isActive("orderedList")}
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          />
          <ToolbarButton
            label="Quote"
            title="Blockquote"
            className="font-55-roman"
            active={editor?.isActive("blockquote")}
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          />
          <ToolbarButton
            label="Table"
            title="Insert table"
            className="font-55-roman"
            active={inTable}
            disabled={toolsDisabled}
            onClick={() =>
              editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            }
          />

          {inTable && (
            <>
              <ToolbarButton
                label="+ Row"
                title="Add row below"
                className="font-55-roman"
                disabled={toolsDisabled}
                onClick={() => editor?.chain().focus().addRowAfter().run()}
              />
              <ToolbarButton
                label="+ Col"
                title="Add column after"
                className="font-55-roman"
                disabled={toolsDisabled}
                onClick={() => editor?.chain().focus().addColumnAfter().run()}
              />
              <ToolbarButton
                label="- Row"
                title="Delete row"
                className="font-55-roman"
                disabled={toolsDisabled}
                onClick={() => editor?.chain().focus().deleteRow().run()}
              />
              <ToolbarButton
                label="- Col"
                title="Delete column"
                className="font-55-roman"
                disabled={toolsDisabled}
                onClick={() => editor?.chain().focus().deleteColumn().run()}
              />
              <ToolbarButton
                label="Del Table"
                title="Delete table"
                className="font-55-roman"
                disabled={toolsDisabled}
                onClick={() => editor?.chain().focus().deleteTable().run()}
              />
            </>
          )}

          <span aria-hidden="true" className="mx-1 h-4 w-px bg-[#d6d6d2]" />

          <ToolbarButton
            label="Link"
            title="Insert or edit link"
            className="font-55-roman"
            active={editor?.isActive("link")}
            disabled={toolsDisabled}
            onClick={handleLink}
          />
          <ToolbarButton
            label="Clear"
            title="Clear formatting"
            className="font-55-roman text-[#626260]"
            disabled={toolsDisabled}
            onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}
          />

          <span aria-hidden="true" className="mx-1 h-4 w-px bg-[#d6d6d2]" />

          <ToolbarButton
            label="Undo"
            title="Undo"
            className="font-55-roman"
            disabled={toolsDisabled || !editor?.can().undo()}
            onClick={() => editor?.chain().focus().undo().run()}
          />
          <ToolbarButton
            label="Redo"
            title="Redo"
            className="font-55-roman"
            disabled={toolsDisabled || !editor?.can().redo()}
            onClick={() => editor?.chain().focus().redo().run()}
          />
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={toggleSourceMode}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center justify-center rounded-xs border px-2 font-mono text-[11px] transition-colors",
            sourceMode
              ? "border-[#6b1720] bg-[#6b1720] text-white"
              : "border-[#d6d6d2] bg-white text-[#4a4a48] hover:border-[#202020]",
          )}
        >
          {sourceMode ? "Visual" : "</> HTML"}
        </button>
      </div>

      {sourceMode ? (
        <textarea
          id={id}
          rows={9}
          disabled={disabled}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="block w-full resize-y bg-white p-3 font-mono text-sm leading-relaxed text-[#202020] placeholder:text-[#8e8e8e] focus:outline-none"
        />
      ) : (
        <EditorContent editor={editor} />
      )}
    </div>
  );
}
