import {expect, test, type Locator} from "@playwright/test";

const contract = {
    data: {title: "Explore the collection", cards: []},
    settings: {colour: "#285078"},
};
const cards = [
    {type: "category", title: "Outerwear", link: "/shop/outerwear", thumbnail: "/assets/categoryfeatured/women-coats.svg", altText: "Long winter coats"},
    {type: "product", title: "Running tee", link: "/shop/tee.html", thumbnail: "/assets/categoryfeatured/atomic-endurance-running-tee.svg", altText: "Red endurance shirt"},
    {type: "external", title: "Training club", link: "https://club.example.test/running", thumbnail: "/assets/categoryfeatured/nike-running.svg", altText: "Running collection"},
    {type: "subcategory", title: "Jackets", link: "/shop/outerwear?cat=12", thumbnail: "/assets/categoryfeatured/women-jackets.svg", altText: "Lightweight jackets"},
    {type: "cms", title: "Layering guide", link: "/shop/guides/layering", thumbnail: "/assets/categoryfeatured/women-layers.svg", altText: "Examples of layered clothing"},
];
const mobile = {width: 375, height: 667};
const desktop = {width: 1280, height: 800};

let widget: Locator;
let links: Locator;
let previous: Locator;
let next: Locator;

test.beforeEach(async ({page}) => {
    await page.route("**/default.json", route => route.fulfill({json: contract}));
    await page.route("**/data.json", route => route.fulfill({json: cards}));
    await page.goto("/?reactedge_debug=eager");
    widget = page.locator("categoryfeatured-widget");
    links = widget.getByRole("link");
    previous = widget.getByRole("button", {name: "Show previous categories"});
    next = widget.getByRole("button", {name: "Show more categories"});
    await expect(widget).toBeVisible();
});

test("Display the featured section title using the title and colour defined in the contract.", async () => {
    const title = widget.getByRole("heading", {name: contract.data.title, exact: true});
    await expect(title).toBeVisible();
    await expect(title).toHaveCSS("color", "rgb(40, 80, 120)");
});

test("Allow integrators to feature categories, subcategories, products, CMS pages and external websites within the same section.", async () => {
    const section = widget.getByRole("region", {name: contract.data.title});
    await expect(section.getByRole("link")).toHaveCount(cards.length);
    for (const card of cards) {
        const link = section.locator('[data-categoryfeatured-card-type="' + card.type + '"]');
        await expect(link).toBeVisible();
        await expect(link).toHaveText(card.title);
        await expect(link).toHaveAttribute("href", card.link);
    }
});

test("Display featured cards in the order supplied by the host website.", async ({page}) => {
    await expect(links).toHaveText(cards.map(card => card.title));
    const reordered = [...cards].reverse();
    await page.route("**/data.json", route => route.fulfill({json: reordered}));
    await page.reload();
    await expect(links).toHaveText(reordered.map(card => card.title));
});

test("Display each featured card with its corresponding title, thumbnail and alternative text.", async () => {
    for (const card of cards) {
        const link = links.filter({hasText: card.title});
        await expect(link).toHaveText(card.title);
        const image = link.getByRole("img", {name: card.altText, exact: true});
        await expect(image).toBeVisible();
        await expect(image).toHaveAttribute("src", card.thumbnail);
        await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
});

test("Allow visitors to navigate to the corresponding internal destination by selecting a featured card.", async ({page}) => {
    await page.route("**/shop/**", route => route.fulfill({contentType: "text/html", body: "Destination"}));
    for (const card of cards.filter(card => card.type !== "external")) {
        await test.step(card.type, async () => {
            await links.filter({hasText: card.title}).click();
            await expect(page).toHaveURL(card.link);
            await page.goBack();
            await expect(widget).toBeVisible();
        });
    }
});

test("Open external destinations in a new browser tab when the card type is configured as external.", async ({page, context}) => {
    const external = cards.find(card => card.type === "external")!;
    const original = page.url();
    await context.route(external.link, route => route.fulfill({contentType: "text/html", body: "Training club"}));
    const opened = page.waitForEvent("popup");
    await links.filter({hasText: external.title}).click();
    const tab = await opened;
    await expect(tab).toHaveURL(external.link);
    await expect(page).toHaveURL(original);
    await tab.close();
});

test("Allow visitors to browse featured cards using previous and next controls on mobile.", async ({page}) => {
    await page.setViewportSize(mobile);
    const first = links.first();
    const second = links.nth(1);
    await expect(next).toBeVisible();
    await expect(first).toBeInViewport({ratio: 0.95});
    await expect(second).not.toBeInViewport({ratio: 0.95});
    await next.click();
    await expect(second).toBeInViewport({ratio: 0.95});
    await expect(first).not.toBeInViewport();
    await previous.click();
    await expect(first).toBeInViewport({ratio: 0.95});
    await expect(second).not.toBeInViewport({ratio: 0.95});
});

test("Adapt the navigation controls when switching between mobile and desktop screen sizes.", async ({page}) => {
    await page.setViewportSize(desktop);
    await expect(previous).toBeHidden();
    await expect(next).toBeHidden();
    await page.setViewportSize(mobile);
    await expect(previous).toBeVisible();
    await expect(next).toBeVisible();
    await page.setViewportSize(desktop);
    await expect(previous).toBeHidden();
    await expect(next).toBeHidden();
    await expect(links).toHaveCount(cards.length);
});

test("Hide the entire featured section when no cards are supplied.", async ({page}) => {
    await page.route("**/data.json", route => route.fulfill({json: []}));
    await page.reload();
    const mounted = widget.locator("div.reactedge-categoryfeatured");
    await expect(mounted).toBeAttached();
    await expect(mounted).toBeEmpty();
    await expect(widget.getByRole("region")).toHaveCount(0);
});
