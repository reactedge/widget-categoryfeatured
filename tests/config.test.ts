import assert from "node:assert/strict";
import test from "node:test";
import {readPreviewConfig, readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";

const card = {type: "category", title: "Outerwear", link: "/coats", thumbnail: "/coats.svg"};
const contract = {data: {title: "Featured", cards: [card]}, settings: {colour: "#334455"}};
const hosted = {type: "product", title: "Hat & scarf", link: "/set", thumbnail: "/set.svg"};

test("preview and browser use frozen contract cards with schema defaults when host data is omitted", () => {
    const preview = readPreviewConfig(contract);
    const browser = readWidgetConfig(contract, undefined);
    assert.ok(Object.isFrozen(preview) && Object.isFrozen(browser));
    assert.deepEqual(preview, {...contract, data: {...contract.data, cards: [{...card, altText: ""}]}});
    assert.deepEqual(browser, preview);
    const noCards = {...contract, data: {title: "Featured"}};
    assert.deepEqual(readPreviewConfig(noCards).data.cards, []);
    assert.doesNotMatch(renderHtml(noCards), /<section/);
});

test("host cards replace only the contract cards and receive the same defaults", () => {
    const browser = readWidgetConfig(contract, [hosted]);
    assert.ok(Object.isFrozen(browser));
    assert.deepEqual(browser, {...contract, data: {...contract.data, cards: [{...hosted, altText: ""}]}});
    assert.deepEqual(contract.data.cards, [card]);
});

test("invalid contract cards and invalid host overrides are rejected", () => {
    const cards = [{...card, link: ""}];
    const invalid = {...contract, data: {...contract.data, cards}};
    assert.throws(() => readPreviewConfig(invalid));
    assert.throws(() => readWidgetConfig(invalid, [hosted]));
    assert.throws(() => readWidgetConfig(contract, cards));
    assert.throws(() => renderHtml(contract, undefined, cards));
});

test("SSR renders contract cards unless the host supplies replacements", () => {
    const preview = renderHtml(contract);
    assert.match(preview, /reactedge-categoryfeatured/);
    assert.match(preview, /Outerwear/);
    assert.match(preview, /href="\/coats"/);
    assert.match(preview, /alt=""/);
    const html = renderHtml(contract, undefined, [hosted]);
    assert.match(html, /Featured/);
    assert.match(html, /Hat &amp; scarf/);
    assert.doesNotMatch(html, /Outerwear/);
});

test("an empty or non-array host value suppresses the entire section", () => {
    for (const bootstrap of [[], {}, null]) {
        assert.equal(readWidgetConfig(contract, bootstrap), null);
        assert.doesNotMatch(renderHtml(contract, undefined, bootstrap), /<section|Featured|Outerwear/);
    }
});
