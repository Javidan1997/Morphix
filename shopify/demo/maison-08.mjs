import { ASSET_ROOT, rooms, pieces, stories } from '../src/maison-08/catalog.js';

const base = '/shopify-templates/maison-08';
const assets = '/shopify-templates/assets/';
const products = Object.fromEntries(pieces.map((piece, i) => {
  const variants = piece.finishes.map(([title, color], j) => ({
    id: 808000 + i * 10 + j, title, price: piece.price * 100, available: true,
    featured_image: null, option1: title, swatch_color: color,
  }));
  const image = `${assets}${ASSET_ROOT}${piece.handle}.webp`;
  return [piece.handle, {
    id: 8080 + i, handle: piece.handle, title: piece.title, url: `${base}/products/${piece.handle}`,
    price: variants[0].price, available: true, type: piece.material, description: piece.description,
    room: piece.room, dimensions: piece.dimensions, featured_image: image, images: [image], variants,
    selected_or_first_available_variant: variants[0],
  }];
}));

const items = Object.values(products);
const all = { title: 'Objects to live with.', description: 'Curated furniture and objects for modern living.', products: items, url: `${base}/collection` };
const collections = Object.fromEntries(rooms.map(room => [`maison-08-${room.id}`, {
  title: room.name, description: room.intro, url: `${base}/collection/${room.id}`,
  products: items.filter(product => room.products.includes(product.handle)), handle: `maison-08-${room.id}`,
}]));
const articles = stories.map(story => ({
  title: story.title, handle: story.id, tags: [story.category], excerpt: story.subtitle,
  content: story.copy.map(paragraph => `<p>${paragraph}</p>`).join(''),
  image: `${assets}${ASSET_ROOT}${story.image}.webp`, url: `${base}/journal/${story.id}`,
}));
const blog = { title: 'The journal', articles, url: `${base}/journal` };
const residenceTours = {
  'loft-14': 'Loft 14 · Conversation room',
  'loft-14/dining': 'Loft 14 · Dining room',
  'penthouse-19': 'Penthouse 19 · Salon',
  'penthouse-19/loggia': 'Penthouse 19 · Loggia',
};

export const maisonRoutes = [
  ...rooms.flatMap(room => [`maison-08/rooms/${room.id}`, `maison-08/collection/${room.id}`]),
  ...Object.keys(residenceTours).map(path => `maison-08/residences/${path}`),
  ...items.map(product => `maison-08/products/${product.handle}`),
  'maison-08/collection', 'maison-08/journal', ...articles.map(article => `maison-08/journal/${article.handle}`),
];

export function maisonFixture(path) {
  const [page, handle] = path.split('/');
  const context = {};
  let template = 'page.maison-08';
  let title;
  if (page === 'rooms') {
    const room = rooms.find(item => item.id === handle);
    if (!room) return null;
    title = room.name;
  } else if (page === 'residences') {
    title = residenceTours[path.slice('residences/'.length)];
    if (!title) return null;
  } else if (page === 'collection') {
    template = 'collection.maison-08';
    context.collection = handle ? collections[`maison-08-${handle}`] : all;
    if (!context.collection) return null;
    title = context.collection.title;
  } else if (page === 'products') {
    template = 'product.maison-08';
    context.product = products[handle];
    if (!context.product) return null;
    title = context.product.title;
  } else if (page === 'journal') {
    template = handle ? 'article.maison-08' : 'blog.maison-08';
    context.blog = blog;
    context.article = articles.find(article => article.handle === handle);
    if (handle && !context.article) return null;
    title = context.article?.title || blog.title;
  } else if (page) return null;
  return { template, products, collections, context, title: title && `${title} | MAISON 08` };
}
