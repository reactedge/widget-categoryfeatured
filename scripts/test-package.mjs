import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import { WidgetComponent } from "../dist/npm/ssr.js";

const id = checkNpmPackage({ css: true });
const contract = JSON.parse(readFileSync("public/default.json", "utf8"));
const bootstrap = JSON.parse(readFileSync("public/data.json", "utf8"));
const html = renderToStaticMarkup(createElement(WidgetComponent, { contract, bootstrap }));
assert.ok(html.includes(`reactedge-${id}`));
assert.ok(html.includes("Atomic Endurance Running Tee"));
for (const card of bootstrap) assert.ok(html.includes(card.thumbnail));
const empty = renderToStaticMarkup(createElement(WidgetComponent, { contract, bootstrap: [] }));
assert.doesNotMatch(empty, /<section/);
