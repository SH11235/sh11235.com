export function externalLinks(site) {
  const { hostname } = new URL(site);
  return {
    name: "external-links",
    element: {
      filter: ["a"],
      visit(node, ctx) {
        const url = URL.parse(String(node.properties.href ?? ""), site);
        if (!url || !/^https?:$/.test(url.protocol) || url.hostname === hostname) return;
        ctx.setProperty(node, "target", "_blank");
        ctx.setProperty(node, "rel", "noopener");
      },
    },
  };
}
