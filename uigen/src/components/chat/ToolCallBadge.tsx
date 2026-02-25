"use client";

import { ToolInvocation } from "ai";
import { Loader2 } from "lucide-react";

function getLabel(toolName: string, args: Record<string, unknown>): string {
  const path = args.path as string | undefined;
  const filename = path ? (path.split("/").pop() || path) : null;

  if (toolName === "str_replace_editor" && filename) {
    switch (args.command) {
      case "create":     return `Creating ${filename}`;
      case "str_replace": return `Editing ${filename}`;
      case "insert":     return `Editing ${filename}`;
      case "view":       return `Viewing ${filename}`;
      case "undo_edit":  return `Undoing edit in ${filename}`;
    }
  }

  if (toolName === "file-manager" && filename) {
    if (args.command === "rename") {
      const newPath = args.new_path as string | undefined;
      const newFilename = newPath ? (newPath.split("/").pop() || newPath) : newPath;
      return `Renaming ${filename} → ${newFilename}`;
    }
    if (args.command === "delete") return `Deleting ${filename}`;
  }

  return toolName;
}

interface ToolCallBadgeProps {
  toolInvocation: ToolInvocation;
}

export function ToolCallBadge({ toolInvocation }: ToolCallBadgeProps) {
  const label = getLabel(toolInvocation.toolName, toolInvocation.args);
  const isDone = toolInvocation.state === "result";

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}

export { getLabel };
