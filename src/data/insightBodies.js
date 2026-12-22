// Article text, loaded only on article pages. Metadata lives in insights.js.
// Small Markdown subset, one blank line between blocks:
//   ## heading, ### subheading, - list, 1. steps, | table | rows |,
//   **bold** and [links](/path).

export const insightBodies = {
  "3d-product-configurator-cost": `
A custom 3D product configurator can start in the low thousands of dollars for one simple product. It can reach six figures for a large catalog with engineering rules and ERP links. The spread is wide because "configurator" covers very different projects. This guide explains what moves the number, so you can work out which project is yours.

Our own prices are public. For a pergola configurator with one model and a simple set of options, **3D design plus development starts at $2,000**. Design only or development only each starts at $1,000. You can [try the live demo](/pergola-configurator) to see what those options look like in practice.

## The five things that set the price

- **How many 3D models you need.** Ten sizes of one product may need a single flexible model. Ten unrelated products need ten.
- **How the options affect each other.** Swapping a color is simple. "Add a post when the width passes a limit" is a rule that someone has to define, build and test.
- **How price is calculated.** A fixed price per option is quick. Price by area, by dealer or by region takes longer, mostly because the rules must be agreed first.
- **What happens after the last click.** Sending an email is easy. Creating a cart line, a CRM deal or a production drawing is integration work.
- **How real it must look.** Product on a clean background costs less than product in a furnished terrace, day and night, on a phone.

## Three typical scopes

| Scope | What it includes | What drives the cost |
| Simple | One product, a few finishes and sizes, a quote form | Model quality and phone performance |
| Rules-based | Dimensions, dependent options, live price, saved designs | Product rules and testing |
| Connected | Several product lines, dealer pricing, CRM, ERP or Shopify | Integrations and data ownership |

Most first projects should be the first or second kind. Prove that buyers use it, then connect more systems.

## Custom build or monthly software?

Monthly software gets you started quickly if your product fits its templates. You pay for as long as you use it, and unusual rules can be hard or impossible to add. A custom build costs more at the start, but you own the models and the code, and it follows your product instead of the other way round.

Compare them over three years, not one month. Add the subscription, setup fee, 3D model fees and per-lead or per-user charges on one side. Add the build, hosting and a yearly maintenance budget on the other.

## Costs people forget

- **Preparing the models.** Manufacturing CAD files are too heavy for a web page. See [how to prepare CAD models for the web](/insights/prepare-cad-models-for-web-3d-configurator).
- **Collecting the rules.** Somebody on your team must confirm spans, limits and prices.
- **Changes after launch.** New finishes and new sizes are certain. Ask what each one costs.
- **Analytics.** Without it you cannot tell whether the configurator produces quotes.

## How to get an accurate quote

Send these five things to any supplier and you will get a much tighter number:

1. One product to start with, and why you chose it.
2. Its options, with a note on which ones depend on each other.
3. A price list, even a rough one.
4. The 3D or CAD files you already have, or clear photos and drawings.
5. Where a finished design should go: inbox, CRM, cart or production.

## Common questions

### How long does it take?

Our plan for a simple configurator is four weeks from an agreed start: scope, model, build, then testing and launch. Complex rules, extra models and integrations get their own schedule.

### Can I start small and add products later?

Yes, and it is usually the better plan. Ask for the options and prices to live in data, not in code, so a second product does not mean a second project.

### Do I need Shopify?

No. A configurator can sit on any website. If you do sell on Shopify, read [how 3D configurators work with Shopify](/insights/shopify-3d-product-configurator).
`,

  "pergola-configurator-software-guide": `
Pergola buyers ask for a price before they know what they want. They send a photo, a rough size and "how much?". A pergola configurator turns that into a proper specification. The buyer chooses size, roof, sides and finish in 3D, and you receive something you can actually quote.

This guide covers what pergola configurator software should do, which product rules matter, and how to choose between buying and building. We make one ourselves, so treat this as an informed but interested view. The [live demo](/pergola-configurator) lets you check our claims.

## What it should let a buyer do

- Set width, projection and height within the sizes you really make.
- Choose freestanding or wall-mounted.
- Tilt the louvers and see the shade change.
- Add sliding glass, fixed glass, ZIP screens or panels to each side.
- Pick frame and blade colors separately.
- Add lighting and heaters, then see the result at night.
- Send the finished design with a quote request.

## The rules matter more than the graphics

A beautiful model that allows an impossible pergola creates work for your team. These are the rules to settle first. The examples come from our demo product, so your own limits will differ.

| Rule | Example from our demo |
| Bay width | Wider than 14′ 9″, the frame splits into two bays |
| Projection | Deeper than 14′, a middle post is added on each side |
| Wall mounting | The wall side loses its posts and cannot take a screen |
| Sliding glass | Panels open to 75% at most, because they stack inside the bay |

If your sales team explains a rule on the phone every week, it belongs in the configurator.

## Buy or build?

**Subscription software** suits you if you sell a common product type, need to start soon and can accept the supplier's layout and rules. Check three things: whether your exact spans and side systems are supported, who owns the 3D models, and what happens to old quotes if you leave.

**A custom configurator** suits you if your system has its own structure, you want it to look like your brand, or designs must reach your CRM or production in a specific format. Ours starts at $2,000 for a simple scope. [The cost guide](/insights/3d-product-configurator-cost) explains what raises that.

## Should you show prices?

There are three workable choices:

- **An exact price**, if your price list is stable and complete.
- **An estimate or range**, clearly labeled, when installation or site conditions vary.
- **No price**, with a promise to reply within a set time.

An estimate is often the best start. It filters out buyers with the wrong budget without committing you to a number before a site visit.

## What your sales team should receive

- Name, contact details and location.
- Every dimension and option, in the words your team uses.
- A picture of the design.
- A link that reopens the same design, so a change takes a minute and not a new email chain.

Our demo packs a whole design into a 12-character code. The buyer can share the link, and the salesperson sees exactly the same pergola.

## Test it before you buy

1. Open it on a mid-range phone, on mobile data.
2. Try to build something you cannot manufacture.
3. Send a quote request and read what arrives.
4. Reopen the shared link on another device.
5. Ask how a new color or a price change gets added, and by whom.

## Common questions

### Does it work for dealers and installers?

Yes. A dealer can use the same configurator in the showroom on a tablet. If dealers have different prices, agree early on who sees which one.

### Do we need 3D models already?

No. Drawings, a brochure and good photos are often enough to build a web model. Existing CAD files help, but they need to be simplified first.

### Will it replace site visits?

No. It replaces the back-and-forth before the visit. You still check the wall, the ground and access in person.
`,

  "shopify-3d-product-configurator": `
Shopify can show a 3D model on a product page without any extra app. A configurator is different: the buyer changes the product, and the cart must hold exactly what they chose at the right price. This guide explains where Shopify helps, where it stops, and how to plan the gap.

## What Shopify gives you

Shopify accepts GLB and USDZ files as product media, and most modern themes can show them. According to [Shopify's product media documentation](https://help.shopify.com/en/manual/products/product-media/product-media-types), a 3D model can be up to 500 MB. That is an upload limit and not a target. Shopify's guidance for people making models recommends about 4 MB, and we agree.

This is enough if you only want buyers to rotate a product or view it in their room.

## Where variants stop working

Since October 2025, [a product can have up to 2,048 variants](https://changelog.shopify.com/posts/we-ve-increased-the-product-variant-limit-to-2048) on every Shopify plan. That sounds like plenty until you multiply the options.

Take a shade structure with 10 widths, 10 depths, 6 colors and 4 side systems. That is 10 × 10 × 6 × 4 = 2,400 combinations, and it is still a simple product. Anything sold by exact size passes the limit at once.

Use variants when the buyer picks from a short list that you stock. Use a configurator when they enter dimensions or combine many options.

## Four ways to get the right price into the cart

| Approach | Good for | Watch out for |
| Real variants | Short, fixed option lists | The variant limit and catalog upkeep |
| Add-on products | Extras with their own price, such as a light kit | Buyers removing one part of a set |
| Price-band variants | Made-to-measure items priced by size band | Rules must stay in step with the variants |
| Cart transform function | Prices worked out from the configuration | Direct price changes need Shopify Plus |

On the last one, [Shopify's Cart Transform documentation](https://shopify.dev/docs/api/functions/latest/cart-transform) limits the operation that updates a line's price to Plus and development stores. Check your plan before you design around it.

Whichever you choose, never trust a price sent by the browser. Calculate it again on Shopify's side.

## Keep the design with the order

Save the choices as line item properties, so the width, finish and options show in the cart, the order and the packing slip. Add a short design code too. With it, your team can reopen the exact configuration when a customer calls.

Our [Shadeline concept store](/shopify-templates/shadeline) shows this pattern. It has a 3D preview, size and finish inputs, a live price from stored price rules, and a cart line that carries the full specification.

## Keep the page fast

- Show a normal image first and load the 3D when the buyer reaches it.
- Compress the model and its textures. [Our model guide](/insights/prepare-cad-models-for-web-3d-configurator) has the steps.
- Keep the product name, description and price as ordinary text, so search engines and screen readers can use them.
- Test on a real phone, not only on your laptop.

## App or custom build?

Choose an app if your options are mostly colors and add-ons, and you are happy with its layout. Choose a custom section if you sell by dimension, need your own rules, or want the configurator to feel like part of the store. A custom section can still be edited in the theme editor.

## Common questions

### Will a configurator slow down my store?

It does not have to. Load it only on the products that use it, and only when the buyer scrolls to it or taps a button.

### Can customers order a made-to-measure product without a quote?

Yes, if your price rules cover every valid size. If they do not, let the buyer send the design as a quote request.

### Can I keep my current theme?

Usually. An Online Store 2.0 theme can take a configurator as a new section on selected products. See our [Shopify development page](/shopify) for how we work with existing stores.
`,

  "prepare-cad-models-for-web-3d-configurator": `
CAD files are made for manufacturing. They include every screw, thread and internal part. A web page needs the opposite: a light model that loads quickly on a phone and still looks right. This is the process for getting from one to the other.

## What the difference looks like

These are files from our own demos, before and after preparation for the web:

| Model | Before | After |
| Patio scene | 13.5 MB | 1.8 MB |
| Pool scene | 5.3 MB | 3.0 MB |
| Deck scene | 6.5 MB | 1.7 MB |

The patio scene loses about 87% of its size. On a phone, that decides whether the buyer sees the product or leaves.

## What to send your 3D team

- **CAD in STEP format** if you have it. Most CAD programs can export it.
- **Real dimensions** for each size, including minimum and maximum.
- **Finish references**: RAL codes, material samples or close-up photos in daylight.
- **Photos of the product installed**, so proportions and details can be checked.
- **A list of moving parts** and how far each one moves.

No CAD? A dimensioned drawing and clear photos are enough for many products.

## The preparation steps

1. **Remove what nobody sees.** Internal parts, threads and hidden fixings go first.
2. **Rebuild the visible shapes.** CAD surfaces convert into messy triangles. Clean geometry is smaller and catches light properly.
3. **Keep the detail where it counts.** Edges, joints and handles sell the product. Flat panels need very few triangles.
4. **Separate the parts that change.** If the frame and louvers have different colors, they must be different materials with clear names.
5. **Create the materials.** Reuse a few good textures instead of one large image per part.
6. **Compress and export as GLB.** Mesh compression and modern texture formats do most of the final reduction.
7. **Check it on a phone.** Look at loading time, heat and smooth rotation.

## Fixed models or parametric models?

If you sell five fixed sizes, five models can work. If you sell any width between two limits, the model must be parametric: posts, beams and louvers are placed by code as the size changes. Stretching a finished model does not work, because it stretches the profiles as well.

Our [pergola configurator](/pergola-configurator) is parametric. When you widen it past its limit, it adds a post and splits the roof into two bays.

## Target sizes

Treat these as sensible starting points, not laws:

- A single product: under 4 MB, and less if it is simple.
- A product in a scene: load the product first and the surroundings after it.
- Textures: 1,024 pixels is enough for most parts. Save 2,048 for surfaces seen up close.

## Common mistakes

- Uploading the CAD export directly and hoping compression fixes it.
- Naming parts "Body_37", which makes later changes slow.
- Baking a color into the texture, so a new finish needs new artwork.
- Checking only on an office computer.

## Common questions

### Which format should I ask for?

GLB for the web. Ask for the editable source file too, such as Blender, so you are never tied to one supplier.

### Are my engineering files safe?

A web model does not contain the manufacturing detail, because that is what gets removed. Anyone can download what a browser displays, so nothing confidential should be in it.

### Can the same model be used for images?

Yes. One good source model can produce the web version, studio renders and lifestyle images. We cover that in [renders or photography](/insights/3d-renders-vs-product-photography).
`,

  "chatgpt-quote-automation-from-email": `
"Hi, can I get a price for a 4 by 3 pergola in black?" A message like that takes ten seconds to read and much longer to process. Someone copies it into the CRM, spots what is missing, writes back, waits, and finally opens the quote template. AI is good at the middle part of that job. It should not do the last part alone.

## What the workflow looks like

1. **An inquiry arrives** by email, form or chat.
2. **The AI extracts the details** into fixed fields: product, size, color, location, deadline.
3. **Your system checks them.** Is the size within range? Is the color in the catalog? Is anything missing?
4. **If something is missing,** a reply is drafted that asks only for that.
5. **If it is complete,** the price is calculated from your price list and a draft quote is prepared.
6. **A person reviews and sends it.** The CRM is updated either way.

You can see a small version of this on [our homepage](/), with a sample message, the extracted details and a draft that waits for review.

## The rule that keeps it safe

**Let the AI read. Do not let it do the math.** A language model is very good at understanding "roughly 4 by 3, black or dark gray". It is not a price list. The price should come from the same rules every time, in ordinary code or in your existing system.

The same goes for sending. Keep a person on the send button until you have checked enough drafts to trust the pattern. For high-value quotes, keep them there for good.

## Extract into fields, not into a paragraph

Ask for structured output with set field names, and let every field be empty. A blank "height" is useful, because it triggers a question. A guessed height is a mistake waiting to reach a customer.

| Customer writes | Field | Saved as |
| "4 by 3" | Width, depth | 4 m, 3 m, marked "confirm units" |
| "black" | Finish | Closest catalog color, marked "confirm" |
| Nothing about mounting | Mounting | Empty, so ask |

## What you need before you start

- A catalog and a price list that a computer can read. A tidy spreadsheet is fine.
- A written list of the details needed for a quote.
- Twenty or thirty old inquiries to test with, including the messy ones.
- One place where leads live. If that is not settled, read [Zoho, GoHighLevel or HubSpot](/insights/crm-automation-zoho-gohighlevel-hubspot) first.

## Test it with real messages

Run the old inquiries through and compare the result with what your team did at the time. Count three things: fields it got right, fields it left empty correctly, and fields it invented. The third number matters most. Fix that before anything goes live.

## Privacy

Inquiries contain personal details. Send only what the task needs, check your AI provider's data terms, and tell customers in your privacy notice that you use automated processing. If you sell in Europe, ask whoever handles your GDPR questions to review the flow.

## Where to begin

Start with extraction only. No drafting and no pricing. When a new inquiry appears in the CRM with its fields filled in, your team saves time on the first day and nothing risky has happened. Add the drafts once the fields are reliable.

## Common questions

### Will customers notice?

They will notice faster replies. The message still comes from your team, in your words, after a person has read it.

### Does it work for photos and drawings?

Partly. AI can describe a photo and read text on a drawing, but measurements taken from an image should always be confirmed.

### Is a configurator better?

They solve different halves of the problem. A [configurator](/insights/3d-configurators-increase-conversion) collects clean details from buyers who visit your site. Extraction cleans up what arrives everywhere else. Many companies need both.
`,

  "3d-configurators-increase-conversion": `
When a product comes in many sizes, finishes and add-ons, a normal page asks the buyer to imagine the version they want. A 3D configurator shows it to them. That helps some products a lot and others very little. Here is how to tell the difference, and how to measure it on your own site.

## Why it can help

- **It removes doubt.** The buyer sees their combination and not a photo of a different one.
- **It answers questions early.** Limits, options and compatibility are visible before anyone calls.
- **It creates commitment.** A design someone has made is easier to come back to than a page they once read.
- **It improves the lead.** Your team receives a specification instead of "please send prices".

## When it is worth it

A configurator tends to pay off when most of these are true:

- The order value is high enough that buyers take time to decide.
- Options change how the product looks or fits.
- Buyers often ask "can I have it in…?" or "what would it look like with…?".
- Your team spends time turning vague requests into quotes.

If you sell one product in three colors, good photos will probably do the same job for less.

## Be careful with big percentages

You will see impressive conversion figures quoted by configurator companies. Ask what was measured, on which product and against what. People who use a configurator were often more interested to begin with, so comparing them with everyone else makes any tool look good.

## How to measure it honestly

1. **Record the numbers first.** Quote requests, orders and time to quote for at least a month before launch.
2. **Track the steps.** Configurator opened, first change, design finished, request sent.
3. **Compare like with like.** Show it to half of your visitors if you have the traffic. If you do not, compare the same product and the same season.
4. **Ask sales.** Are requests more complete? Do they need fewer emails before a quote?

For many manufacturers, the clearest gain is in the last point.

## What a good one needs

- It loads fast on a phone and shows a picture while the 3D loads.
- It only allows products you can make.
- It starts from an attractive default and not an empty scene.
- It saves the design to a link.
- It ends in a clear step: buy, request a quote or book a call.
- It passes the full design to your CRM or cart.

That last item is the one most often left out. A configurator that ends in a screenshot is a toy.

## See the idea working

Our [pergola configurator](/pergola-configurator) includes size limits, dependent options and a quote form. [MOTOR 01](/templates/motor-01/) and [KEYS 01](/templates/keys-01/) show how the same idea works for a car and a keyboard.

If you are now thinking about budget, read [what a 3D configurator costs](/insights/3d-product-configurator-cost).
`,

  "crm-automation-zoho-gohighlevel-hubspot": `
All three of these systems can store contacts, track deals and send follow-ups. The right choice depends less on features than on how you sell and who will look after the system. This comparison comes from a team that sets up all three.

## The short answer

| Choose | If you are | Main trade-off |
| HubSpot | A marketing-led team that wants something easy to learn | Cost can climb as you add seats and higher tiers |
| Zoho | A company that needs flexibility and wants to control cost | It needs careful setup to feel simple |
| GoHighLevel | An agency or local service business that lives on follow-up | Less suited to complex B2B sales |

Prices and plans change often, so check each vendor's pricing page with your real number of users and contacts.

## HubSpot

HubSpot is the easiest of the three to pick up. Forms, email, pages and sales share one contact record, and the reports are readable without training. It suits companies where marketing creates demand and sales closes it.

Before you commit, list the automations you need and check which tier includes them. That is where budgets usually go wrong.

## Zoho

Zoho CRM can be shaped to fit unusual processes: custom modules, your own fields, approval steps and scripts. It also connects to Zoho's accounting, support and inventory apps.

The price of that freedom is setup. An unplanned Zoho system fills up with fields that nobody uses. Decide your stages and required fields on paper first.

## GoHighLevel

GoHighLevel combines a pipeline with SMS, email, calendars, landing pages and review requests. If your sale is "lead comes in, reply within minutes, book a call", it covers the whole path in one place.

It is weaker when deals have many contacts, long stages and detailed product lines.

## How to decide in an afternoon

1. Write down the last ten deals you won, step by step.
2. Mark every step where someone copied data or had to remember something.
3. Pick the three marks that cost the most time.
4. Try those three jobs, and only those, in a trial of each system.

The best system is the one that handles those three with the least effort.

## What to automate first

- **New lead to CRM**, from every form and inbox, with its source.
- **First reply and owner**, so no lead waits for someone to notice it.
- **Follow-up reminders** that stop when the customer answers.

Everything else can wait until these run without trouble. For more examples, see [what CRM automation removes from your week](/insights/what-crm-automation-removes-from-your-week).

## Moving from another system

Clean before you move. Merge duplicates, delete dead fields and agree on what each stage means. Import a small sample, check it with the people who use it daily, then move the rest. Keep the old system readable for a few months.

## What if none of them fit?

Sometimes the process really is unusual. Read [custom or off-the-shelf CRM](/insights/custom-crm-vs-off-the-shelf-crm) before you build, because the answer is often a mix of both.
`,

  "what-web-and-mobile-app-development-costs": `
Nobody can price "an app" without knowing what it does. What you can do is learn what makes one app cost ten times more than another, then use that to shape a first version you can afford.

## What drives the cost

- **User types.** Each role, such as customer, staff or manager, brings its own screens and permissions.
- **Platforms.** One web app that works on phones costs less than web, iOS and Android.
- **Integrations.** Payments, maps, accounting and CRM each add work, and each can fail in its own way.
- **Data.** Moving ten years of records from spreadsheets can be a project of its own.
- **Offline use.** An app that must work without a signal is much harder to build.
- **Rules.** Pricing logic, approvals and exceptions take longer than the screens around them.

## Do you need a mobile app at all?

Start with a web app unless one of these is true:

- People need it without an internet connection.
- It relies on phone features such as background location or Bluetooth.
- Being in the App Store is part of how customers find you.
- Staff use it all day and need it to be instant.

A good web app opens on every device, updates at once and needs no store approval.

## Shape a first version

1. Write one sentence: "This helps **who** do **what** without **which problem**."
2. List every feature you can think of.
3. Keep only those without which that sentence stops being true.
4. Move the rest to a list called "after launch".

Most first versions need one user type, one main job, sign-in and a simple admin view.

## Fixed price or monthly?

**Fixed price** suits a clear scope. You know the cost, and changes are priced separately. **Monthly work** suits a product that will keep changing, because you can reorder priorities as you learn. Many projects use both: a fixed first version, then a monthly plan. [Our pricing page](/pricing) explains how we do each.

## Costs after launch

Plan for hosting, updates, small fixes and support from the start. Apple and Google charge for developer accounts, and services such as SMS and maps charge by use. Ask for a list of these before you sign.

## Reading quotes

If quotes differ a lot, the suppliers have probably understood different projects. Ask each one:

- What is **not** included?
- Who tests it, and on which devices?
- What do I receive at the end: code, designs, accounts?
- What happens if a requirement changes?
- Who will actually do the work?

The cheapest quote is often the one with the longest list of things left out.

## Signs you are ready

You are ready to ask for a price when you can describe the main user, the main job and one example from start to finish. You do not need a specification. A ten-line email and a photo of the spreadsheet you use today is a very good start.
`,

  "3d-renders-vs-product-photography": `
Photography records a product that exists. A 3D render shows one that is modeled. Both can look excellent, and most product companies end up using both. The question is which one to use for which job.

## The quick comparison

| Need | Better choice |
| Product is not made yet | Render |
| Many colors or sizes | Render |
| Cutaway or exploded view | Render |
| Food, fabric movement, skin | Photography |
| People using the product | Photography |
| Proof of a finished project | Photography |
| Images for a configurator | Render |

## Where renders win

**Before production.** You can launch, pre-sell or show dealers a range while the factory is still working on it.

**Across a range.** Once a product is modeled, a new finish is a small change. With photography, every finish means another sample and another shoot.

**For consistency.** Same angle, same light, same background, even for products added a year later.

**For the impossible angle.** Inside the frame, through the wall, or on a terrace in a country you have not shipped to.

## Where photography wins

Real use, real people and real projects. A buyer who is about to spend a large sum wants to see that you have done this before. A slightly imperfect photo of a finished job does that better than a perfect render.

## Be honest about which is which

Label concept images as renders, especially for made-to-order products. Buyers do not mind a render. They do mind when the delivered product does not match it. Check colors against a physical sample and do not show features you do not sell.

## How the cost behaves

Photography costs about the same each time you do it. With 3D, most of the cost is in the first model, and each extra image is cheaper. So the more images, finishes and channels you need, the more sense 3D makes. For one product in one color, a photographer is usually the simpler choice.

## One model, many uses

Plan for reuse and one good model can supply:

- Product page images on a plain background.
- Lifestyle scenes for ads and brochures.
- Exploded views for installers.
- Short films and turntables.
- A [3D configurator](/insights/3d-configurators-increase-conversion).

The web version has to be lighter than the one used for renders. [Preparing CAD models for the web](/insights/prepare-cad-models-for-web-3d-configurator) explains why.

## What to prepare

Send drawings or CAD files, exact finish codes, material samples or close-up photos, and three images whose light and mood you like. Those reference images save more time than any written brief.
`,

  "pergola-configurator-sketch-to-sold": `
This is the story of how a louvered pergola becomes a configurator, using our own demo product. You can [open it](/pergola-configurator) next to this article and try each step as you read.

## 1. Start with the rules, not the model

Before any 3D work, we wrote down what the product can and cannot be. In our demo:

- Width and projection have a minimum and a maximum, in small steps.
- Past 14′ 9″ of width, the frame needs an intermediate post line and becomes two bays.
- A wall-mounted pergola has no posts on the wall side, and nothing can be fitted there.
- Sliding glass opens to 75% at most, because the panels need somewhere to stack.

These decisions shape everything else. If they change late, the model and the price logic change with them.

## 2. Build a model that can change

A pergola of any width cannot be a single fixed file. The posts, beams and louvers are separate parts, placed by code for the chosen size. That is why the number of blades changes when you move the slider, while the profiles keep their true thickness.

## 3. Make the choices feel natural

We ordered the options the way people think about a pergola: size, roof, sides, extras, scene. Each step has a sensible starting value, so the buyer is improving a good design from the first second and never faces an empty screen.

The scene matters more than expected. The same frame on a patio, by a pool or on a rooftop answers "would this suit my place?" in a way that a gray background cannot. Night view does the same for the lighting.

## 4. Load it quickly

The first patio scene was 13.5 MB. After preparation for the web it is 1.8 MB. A still image appears first, and the 3D loads when the visitor reaches it. On a device that cannot run 3D, the page still explains the product and the quote form still works.

## 5. Turn the design into a quote

Every design has a short code. It appears in the address, so a buyer can send the link to a partner or a contractor. When they ask for a quote, the request includes the code, the full specification and their contact details.

The demo also shows an estimate. It is marked as illustrative, because real prices depend on the manufacturer's own list.

## What we would do again

- Agree on the rules in a spreadsheet before modeling.
- Put real limits on every slider.
- Test on phones from the first week.
- Make every design shareable.

## Doing this for your own product

The same path works for carports, awnings, garden rooms, fences and furniture. If you are comparing options, start with [the pergola configurator software guide](/insights/pergola-configurator-software-guide) and [the cost guide](/insights/3d-product-configurator-cost).
`,

  "what-crm-automation-removes-from-your-week": `
Good automation is quiet. You notice it because something annoying has stopped happening. Here are the jobs it can take away, with what triggers each one and what the system does.

## Seven jobs worth removing

| Job done by hand | What replaces it |
| Typing form entries into the CRM | The form creates the contact and the deal |
| Deciding who takes a lead | Rules assign it by region, product or workload |
| Writing the first reply | A personal template goes out at once |
| Remembering to follow up | Timed reminders that stop when the customer replies |
| Asking "where are we with this?" | Stage changes notify the right person |
| Rebuilding the Monday report | A dashboard that is always current |
| Chasing missing documents | A polite reminder after a set number of days |

## Find your own list

For one week, ask everyone to write down each time they copy something from one place to another, or remind someone to do something. Do not discuss it, just collect it. At the end, sort the list by how often each item appears. The top three are your first project.

## Start with the first five minutes

The time between an inquiry and a useful reply is the easiest thing to improve, and customers feel it directly. A simple first setup:

1. An inquiry arrives and becomes a deal with its source recorded.
2. The customer gets a confirmation that says who will reply and when.
3. The owner gets a task with the message attached.
4. If the task is still open the next day, a manager is told.

This is an afternoon of work in most CRMs, and it means no lead disappears.

## What not to automate

- **Bad news.** Delays and complaints need a person.
- **A process nobody agrees on.** Automation makes confusion faster.
- **Rare events.** If it happens twice a year, a checklist is better.
- **Long email sequences** that keep going after the customer has said no.

## Keep it working

Give each automation an owner and a plain name such as "New web lead: assign and confirm". Review the list twice a year and delete what is no longer used. Most CRM mess is old automation that nobody dares to turn off.

## Measure the result

Before you start, note three numbers: time to first reply, leads with no next step, and hours spent on reports. Check them again after a month. If they have not moved, change the automation and not the team.

Still choosing a system? Compare [Zoho, GoHighLevel and HubSpot](/insights/crm-automation-zoho-gohighlevel-hubspot).
`,

  "live-demo-sections-for-education-and-leads": `
A service page says what you can do. A live demo lets the visitor try it. For products that are visual, technical or hard to explain, that small experience can replace several paragraphs. It can also be an expensive toy. The difference is in the planning.

## Decide what the demo should prove

Choose one sentence that the visitor should believe afterwards. For example:

- "Our system handles unusual sizes."
- "This would be easy for my staff to use."
- "It would look right in my home."

If a feature does not support that sentence, leave it out.

## Four kinds of demo

| Type | Works well for | Effort |
| Before and after | Finishes, lighting, renovation | Low |
| Option preview using images | Products with a few key choices | Low |
| Sample workflow | Software and automation | Medium |
| Full 3D configurator | Products with real rules | High |

Start with the simplest one that proves your sentence. The option preview on [our homepage](/) uses ready-made renders, so it loads like any other set of images.

## Make it easy to start

- Show a finished, attractive state at once. Never open with an empty form.
- Suggest the first action: "Try the white frame".
- Let people use it without signing up.
- Say clearly when data is sample data.

## Connect it to a next step

The best moment to offer contact is right after the visitor has done something, and the offer should continue what they started. "Send me this design" works better than "Contact us", because it keeps the effort they have already made.

Pass the choices along with the message, so the first call begins with details.

## Do not let it hurt the page

- Load heavy parts only when they are needed.
- Give the page a normal heading and text that make sense without the demo.
- Support the keyboard and people who prefer reduced motion.
- Prepare a still image for devices that cannot run it.

Search engines need that text too. See [SEO for 3D configurators](/insights/seo-for-3d-configurators-and-live-demos).

## Learn from it

Track how many visitors start, what they change first, and how many continue to your next step. If many start and few continue, the demo is entertaining and the next step is weak. If few start, move it higher or make the first action clearer.

You can see several complete examples in [our demo gallery](/shopify-templates).
`,

  "restaurant-pos-app-that-staff-actually-use": `
A POS screen is used by someone who is standing up, in a hurry and talking to a customer. Design decisions that look fine in a meeting can fail in the first busy hour. This guide lists what to get right, and in what order.

## Follow one order from start to finish

Before you draw a screen, watch a real order: table opened, items added, a change for an allergy, sent to the kitchen, one more drink, bill split three ways, paid, closed. Write down each step and who does it. That list is your specification.

## Design for speed

- **Large buttons** with short names. Fingers are not precise during a rush.
- **The most-ordered items first**, not alphabetical order.
- **No typing** for normal orders. Notes are for exceptions.
- **One tap to repeat** the last round.
- **Undo instead of "Are you sure?"** People stop reading warnings after a day.

## Get modifiers right

Modifiers are where most POS apps become slow. Separate three kinds:

| Kind | Example | How to show it |
| Required | How the steak is cooked | Must be chosen before sending |
| Optional | Extra cheese | Visible, never blocking |
| Free note | "Birthday table" | One tap away |

Mark allergies differently from preferences, on the screen and on the kitchen ticket. "No onion" and "onion allergy" are not the same instruction.

## Plan for bad days

- **The internet drops.** Decide what still works offline. Taking orders should.
- **The printer jams.** Show unsent tickets clearly, with a way to send them again.
- **An item runs out.** Anyone on shift should be able to mark it sold out in seconds.
- **Someone makes a mistake.** Voids need a reason and a name, not a phone call to the owner.

## Give managers their own view

Managers need different things: menu changes, prices, staff permissions and the end-of-day total. Keep these away from the service screens. The daily report should answer four questions at once: what did we sell, how was it paid, what was cancelled, and does the cash match?

## Test it during service

1. Train two people for fifteen minutes, not two hours.
2. Run it on a quiet shift next to the current system.
3. Count the taps for the five most common orders.
4. Watch without helping. Every hesitation is a design problem.

## Build or buy?

Buy if you run a standard restaurant. Existing systems handle payments, tax rules and receipts, and those are hard to build well. Consider custom software when you have an unusual service model, several connected locations, or a system that must work with your own app or stock control. Often the right answer is a custom layer on top of an existing payment system. [What app development costs](/insights/what-web-and-mobile-app-development-costs) explains how to budget for either.
`,

  "glass-and-construction-quote-automation": `
Inquiries for glass, railings, pergolas and similar work rarely arrive complete. There is a photo, one measurement, a town name and "how much?". Demand is not the problem. The problem is the time between that message and a quote you can stand behind.

## Know what a quote really needs

Write down the minimum for each product. For a glass balustrade, it might be:

- Total length and number of corners.
- Height required.
- What it is fixed to: concrete, steel or timber.
- Top-mounted or side-mounted.
- Glass type and handrail.
- Location and access.

If the list has twenty items, split it. Six are needed for an estimate, and the rest for the final price after a site visit.

## Ask for it in the right way

Replace the empty "message" box with short guided questions and pictures. People can choose between two drawings more easily than between two technical words. Let them upload photos from a phone, and let them answer "not sure". An incomplete inquiry is better than an abandoned form.

## Two prices, two stages

| Stage | Based on | Sent by |
| Estimate | Guided answers and your price rules | Automatic draft, quickly checked |
| Final quote | Site survey | A person |

Call the first one an estimate in writing and state what could change it. Customers accept a range if they get it quickly and understand why it is a range.

## A pipeline that matches the work

Generic sales stages do not fit trade work. Use the real ones: new inquiry, details missing, estimate sent, survey booked, final quote sent, won, in production, installed. Now anyone can see where every job is, and "details missing" stops being invisible.

## Follow-ups that help

- **Details missing:** a reminder after two days that lists exactly what is needed.
- **Estimate sent:** a message after a few days that offers to book the survey.
- **Survey booked:** a confirmation with a checklist for access and parking.
- **Quote sent:** a personal call. Do not automate this one.

## Where AI fits

AI is useful for reading messy messages and filling in the fields. It should not decide a price or judge whether something is structurally safe. [Quote automation with ChatGPT](/insights/chatgpt-quote-automation-from-email) explains the setup and the limits.

## Start with one product

Choose the product you quote most often. Build its list of questions, its price rules and its stages. Run it for a month next to the old way, and count how many inquiries became quotes and how long each took. Then add the next product.

For products that buyers want to see, a [3D configurator](/insights/3d-configurators-increase-conversion) can collect the same details in a way that people enjoy.
`,

  "gohighlevel-pages-supabase-custom-domain-stack": `
GoHighLevel is quick for pages, calendars and follow-up. Supabase is a proper database with sign-in and access rules. Together they let a small team launch campaigns quickly and still build a real product behind them. Here is how to divide the work and connect the two.

## Who does what

| Job | Use |
| Campaign pages, booking, SMS and email | GoHighLevel |
| Customer accounts and private data | Supabase |
| Application screens and dashboards | Your own web app |
| Main website, guides and case studies | A fast static site |

The rule behind the table: marketing data lives in GoHighLevel, product data lives in Supabase, and each fact has one owner.

## Set up the domains

- **www.example.com** for the main website.
- **go.example.com** for GoHighLevel pages.
- **app.example.com** for the application.

Separate subdomains let you change one part without touching the others. Set up the email records (SPF, DKIM and DMARC) before the first campaign, or your messages may land in spam.

## Connect them

1. A form in GoHighLevel sends a webhook when someone signs up.
2. A Supabase Edge Function receives it, checks that it is genuine, and saves the record.
3. The app creates the account and shows the right screens.
4. When something important happens in the app, a function updates the contact in GoHighLevel, which starts the right follow-up.

Use one shared ID for each person. Email addresses change and get mistyped.

## Get security right

- Turn on row level security for every table that the browser can reach, then write rules for who sees what.
- Never put the Supabase service key in a web page. It belongs only on the server.
- Check a secret or signature on every webhook.
- Make webhooks safe to repeat. The same event can arrive twice.

## When this stack fits

It fits when you need to sell now, the product is still changing, and a small team runs everything.

It does not fit if you only need a landing page and a calendar, because GoHighLevel alone is enough. It also does not fit if sales are complex, with many contacts per deal. In that case, look at [the CRM comparison](/insights/crm-automation-zoho-gohighlevel-hubspot).

## Keep search traffic on the main site

Put your guides and case studies on the main domain. Campaign pages are made for ads and often change or disappear, so they are a poor home for content that should build traffic for years.

## Launch checklist

1. Test the full path with a real phone and a real email address.
2. Send the same form twice and check that you get one record.
3. Sign in as a normal user and try to open someone else's data.
4. Confirm that unsubscribing works.
5. Export a backup and check that you can read it.
`,

  "ai-automation-that-matches-how-clients-work": `
Most failed AI projects do not fail because of the AI. They fail because they ask people to work in a new way on Monday morning. The projects that last start from what the team already does and remove one step from it.

## Begin with a boring task

Look for work with these four signs:

- It happens every day.
- It starts from text: an email, a call note, a form.
- A person can check the result in a few seconds.
- A mistake is annoying but not serious.

Summarizing a new inquiry has all four. Deciding a refund has two at most.

## Good first projects

| Task | AI prepares | Person decides |
| New inquiry | Summary and missing details | What to offer |
| Customer reply | A draft in your tone | Whether to send it |
| Sales call | Notes and next steps | Which tasks are real |
| Support question | An answer from your own documents | Whether it is right |

## Put it where people already are

If the team lives in the inbox, the summary should appear in the inbox. If they live in the CRM, fill in the CRM fields. Another tab with another login is where automations are forgotten.

## Give it your material

A general model does not know your products, prices or tone. Give it:

- Your real price list and product rules.
- Ten replies that you are proud of.
- A short list of things it must never promise.
- Permission to say "I don't know", and a person to pass the question to.

## Keep a person in charge

Let AI read, sort, summarize and draft. Keep people on prices, promises, complaints and anything legal. Make the draft easy to edit and record who approved it. When the drafts need no edits for several weeks, you can talk about sending the simple ones automatically.

## Measure before and after

Take twenty real examples. Time how long they take by hand. Run them through the automation and time the checking instead. If checking takes as long as doing, the task was a poor choice or the instructions need work.

## Plan for the day it breaks

Models change, services go down and formats shift. Decide in advance what happens then. The inquiry should still reach a person, just without the summary. An automation that hides messages when it fails is worse than none.

## A realistic first month

1. **Week one:** choose the task and collect examples.
2. **Week two:** build it and test on the old examples.
3. **Week three:** use it alongside the old way.
4. **Week four:** fix what annoyed people, then switch over.

For a full example, see [turning emails into draft quotes](/insights/chatgpt-quote-automation-from-email).
`,

  "seo-for-3d-configurators-and-live-demos": `
A 3D configurator can be the best thing on your website and still bring no visitors from Google. The 3D scene is drawn on a canvas, and a search engine cannot read a drawing. The page around it has to do that work.

We learned part of this on our own site. Our pergola page delivers its full text in the page itself. For a long time our other pages delivered little more than a heading and relied on JavaScript for the rest. The pergola page was the one that Search Console flagged for rising impressions. We have since rebuilt the others the same way.

## What a search engine should find

- One clear heading that names the product and what the page does.
- A text description of the options, sizes and limits.
- Real images with useful descriptions.
- Answers to the questions buyers ask before they contact you.
- Ordinary links to and from related pages.

All of it should be in the HTML that the server sends. To check, open the page, choose "View page source" and search for a sentence from the middle. If it is not there, you depend on the search engine running your code.

## One address per page

- Decide whether addresses end with a slash, then link to only that version.
- Make the canonical tag match the address that actually loads.
- List only final addresses in the sitemap, never ones that redirect.

Saved designs need special care. If each design creates its own address, such as **?c=abc123**, point the canonical tag of all of them to the main page. Otherwise you may offer thousands of near-copies of one page.

## Choose what the page is about

"Configurator" alone is too vague. Buyers search for the product and the job: "pergola configurator", "custom sofa builder", "wardrobe planner". Make one strong page for each product type and answer the related questions on it or in linked guides.

## Keep it fast

1. Show an image first, sized correctly so that the page does not jump.
2. Load the 3D code when the visitor scrolls to it or taps a button.
3. Compress models and textures. [This guide](/insights/prepare-cad-models-for-web-3d-configurator) shows how.
4. Test on a phone with a normal connection.

## Build a small group of pages

One page rarely ranks alone. A useful set for one product:

- The configurator page itself.
- A cost guide.
- A buying guide.
- One or two finished projects with photos.

Link them to each other with words that describe the target page and not "click here".

## Check the result

Google Search Console is free and shows which searches bring people, which pages are indexed and why others are not. Look at it once a month. The most useful reports are the queries where you appear on page two, because a better answer on that page can move you up.

Search takes time. Expect weeks before changes show and months before you can judge a new guide.
`,

  "custom-crm-vs-off-the-shelf-crm": `
Most companies should not build a CRM. They should set up a good existing one properly. But some businesses do have a process that standard screens make harder. Here is how to tell which one you are.

## Start with the honest question

Is the CRM wrong, or is it badly set up? If your complaint is "too many fields", "nobody updates it" or "the reports are useless", a new system will have the same problem within a year. Fix the setup first.

## Compare the two

| | Existing CRM | Custom build |
| Start | Days to weeks | Weeks to months |
| Cost pattern | Monthly, per user | Higher at first, then upkeep |
| Email, calendar, mobile app | Included | Must be built or connected |
| Unusual process | Workarounds | Fits exactly |
| Who maintains it | The vendor | You or your supplier |

## When an existing CRM is enough

- You sell in stages: inquiry, call, proposal, decision.
- Your main needs are contacts, reminders and email.
- You want standard reports.
- Nobody in the company wants to own software.

## When custom screens make sense

- Quotes depend on dimensions, materials or engineering rules.
- A won deal turns into a job with its own stages, people and documents.
- Customers or dealers need to sign in and see their own work.
- Staff use three systems to answer one customer question.

## The mix that usually wins

Keep an existing CRM for contacts, email and the sales pipeline. Build only the part that makes your business different, such as a quote builder, a job board or a customer portal, and connect the two. You get mature basics and a perfect fit where it matters, for a fraction of a full build.

Decide which system owns each piece of data. If both can edit the customer's address, sooner or later they will disagree.

## Before you build anything

1. Draw the process as it is today, including the exceptions.
2. Mark the steps where the current system slows people down.
3. Try to solve each one with settings.
4. Price a custom solution only for what remains.
5. Test that part with sample data before you connect it to anything.

## Questions for a supplier

- Do we own the code and the data?
- How do we export everything if we leave?
- Who fixes it when a connected service changes?
- What will upkeep cost each year?

If you have not chosen a base system yet, compare [Zoho, GoHighLevel and HubSpot](/insights/crm-automation-zoho-gohighlevel-hubspot) first.
`,
};
