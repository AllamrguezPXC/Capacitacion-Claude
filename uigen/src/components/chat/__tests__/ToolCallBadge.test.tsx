import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge, getLabel } from "../ToolCallBadge";

describe("getLabel", () => {
  it("returns 'Creating <filename>' for str_replace_editor create", () => {
    expect(getLabel("str_replace_editor", { command: "create", path: "/App.jsx" })).toBe("Creating App.jsx");
  });

  it("returns 'Editing <filename>' for str_replace_editor str_replace", () => {
    expect(getLabel("str_replace_editor", { command: "str_replace", path: "/components/Card.tsx" })).toBe("Editing Card.tsx");
  });

  it("returns 'Editing <filename>' for str_replace_editor insert", () => {
    expect(getLabel("str_replace_editor", { command: "insert", path: "/utils/helpers.ts" })).toBe("Editing helpers.ts");
  });

  it("returns 'Viewing <filename>' for str_replace_editor view", () => {
    expect(getLabel("str_replace_editor", { command: "view", path: "/App.jsx" })).toBe("Viewing App.jsx");
  });

  it("returns 'Undoing edit in <filename>' for str_replace_editor undo_edit", () => {
    expect(getLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" })).toBe("Undoing edit in App.jsx");
  });

  it("returns 'Renaming <file> → <newFile>' for file-manager rename", () => {
    expect(getLabel("file-manager", { command: "rename", path: "/old.jsx", new_path: "/new.jsx" })).toBe("Renaming old.jsx → new.jsx");
  });

  it("returns 'Deleting <filename>' for file-manager delete", () => {
    expect(getLabel("file-manager", { command: "delete", path: "/App.jsx" })).toBe("Deleting App.jsx");
  });

  it("falls back to toolName for unknown tools", () => {
    expect(getLabel("unknown-tool", {})).toBe("unknown-tool");
  });
});

describe("ToolCallBadge", () => {
  afterEach(() => cleanup());

  it("shows a spinner and label while pending", () => {
    render(
      <ToolCallBadge
        toolInvocation={{ state: "call", toolCallId: "1", toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" } }}
      />
    );
    expect(screen.getByText("Creating App.jsx")).toBeDefined();
    expect(document.querySelector(".animate-spin")).not.toBeNull();
  });

  it("shows a green dot and label when done", () => {
    render(
      <ToolCallBadge
        toolInvocation={{ state: "result", toolCallId: "1", toolName: "str_replace_editor", args: { command: "str_replace", path: "/Card.tsx" }, result: "ok" }}
      />
    );
    expect(screen.getByText("Editing Card.tsx")).toBeDefined();
    expect(document.querySelector(".bg-emerald-500")).not.toBeNull();
    expect(document.querySelector(".animate-spin")).toBeNull();
  });
});
