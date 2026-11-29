/**
 * Wrap Markdown/MDX tables in a scroll container while preserving native table
 * semantics. This is performed during content compilation, not after page load.
 */
function hasScrollWrapperClass(node) {
  const classNames = node?.properties?.className;
  return (
    node?.type === "element" &&
    node.tagName === "div" &&
    Array.isArray(classNames) &&
    classNames.includes("table-scroll")
  );
}

function ensureAccessibleScrollWrapper(node) {
  node.properties ??= {};
  node.properties.role ??= "region";
  node.properties.tabIndex ??= 0;
  node.properties.ariaLabel ??= "Tabel dapat digulir / Scrollable table";
}

function wrapTables(parent, insideScrollWrapper = false) {
  if (!Array.isArray(parent?.children)) return;

  const nextChildren = [];
  for (const child of parent.children) {
    const isTable = child?.type === "element" && child.tagName === "table";

    if (isTable && !insideScrollWrapper) {
      nextChildren.push({
        type: "element",
        tagName: "div",
        properties: { className: ["table-scroll"], role: "region", tabIndex: 0, ariaLabel: "Tabel dapat digulir / Scrollable table" },
        children: [child],
      });
      continue;
    }

    const isScrollWrapper = hasScrollWrapperClass(child);
    if (isScrollWrapper) ensureAccessibleScrollWrapper(child);
    wrapTables(child, insideScrollWrapper || isScrollWrapper);
    nextChildren.push(child);
  }

  parent.children = nextChildren;
}

export default function rehypeContentWrappers() {
  return (tree) => wrapTables(tree);
}
