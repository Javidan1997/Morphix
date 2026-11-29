export const ASSET_ROOT = 'maison-08-';

export const rooms = [
  { id: 'living', name: 'Living room', anchor: [-4.5, 0.4, 2.4], intro: 'Soft forms, quiet light.', products: ['cloud-sofa', 'dome-lamp', 'travertine-side-table'], spots: [['cloud-sofa',36,57],['dome-lamp',17,49],['travertine-side-table',20,72]] },
  { id: 'dining', name: 'Dining room', anchor: [-0.1, 0.4, 0.4], intro: 'A place to gather.', products: ['arc-dining-table', 'halo-pendant', 'cove-dining-chair'], spots: [['arc-dining-table',49,64],['halo-pendant',53,21],['cove-dining-chair',20,77]] },
  { id: 'bedroom', name: 'Bedroom', anchor: [3.8, 0.4, -2.6], intro: 'An evening ritual.', products: ['linen-bed', 'dome-lamp', 'travertine-side-table'], spots: [['linen-bed',48,62],['dome-lamp',73,56],['travertine-side-table',67,71]] },
  { id: 'terrace', name: 'Terrace', anchor: [6.0, 0.3, 2.5], intro: 'Life in the open air.', products: ['olive-lounge-chair'], spots: [['olive-lounge-chair',70,72]] },
];

const ivory = ['Ivory bouclé', '#ded1bc'];
const sand = ['Sand linen', '#bda78b'];
const walnut = ['Solid walnut', '#65452d'];
const oak = ['Natural oak', '#ae9470'];
const bronze = ['Patinated bronze', '#77593c'];
export const pieces = [
  { handle:'cloud-sofa', title:'The Cloud Sofa', price:2490, room:'living', material:'Textured bouclé', dimensions:'102″ W × 40″ D × 28″ H', finishes:[ivory,sand,['Olive bouclé','#626049']], description:'Softly curved and generously proportioned, the Cloud brings a familiar warmth to an open room. Its continuous silhouette is wrapped in a richly textured upholstery.' },
  { handle:'arc-dining-table', title:'The Arc Dining Table', price:1890, room:'dining', material:'Solid hardwood', dimensions:'94″ W × 42″ D × 30″ H', finishes:[walnut,oak,['Smoked oak','#574435']], description:'An elongated oval top rests on two rounded pedestals. The uninterrupted grain and generous proportions make it a natural place to gather.' },
  { handle:'dome-lamp', title:'The Dome Lamp', price:890, room:'living', material:'Hand-finished metal', dimensions:'15″ W × 15″ D × 21″ H', finishes:[bronze,['Aged brass','#988052']], description:'A broad, hand-finished metal shade directs a gentle pool of light onto stone and timber. A small lamp with a quietly architectural presence.' },
  { handle:'travertine-side-table', title:'The Travertine Side Table', price:1190, room:'living', material:'Honed travertine', dimensions:'18″ W × 18″ D × 21″ H', finishes:[['Ivory travertine','#cfbd9e'],['Noce travertine','#9b7657']], description:'A simple monolithic form cut from natural travertine. Open pores and variations in the stone give each piece its own character.' },
  { handle:'linen-bed', title:'The Lune Bed', price:2890, room:'bedroom', material:'Linen and solid timber', dimensions:'80″ W × 88″ D × 40″ H', finishes:[sand,['Natural linen','#e1d3bd'],['Flax linen','#95816a']], description:'A low upholstered frame and wide timber headboard bring softness and proportion to the bedroom.' },
  { handle:'halo-pendant', title:'The Halo Pendant', price:740, room:'dining', material:'Ribbed paper and steel', dimensions:'31″ W × 22″ D × 13″ H', finishes:[['Warm ivory','#dfc596'],['Natural paper','#b39c70']], description:'A softly ribbed paper shade diffuses warm light over the dining table. The long, low silhouette follows the shape of the table beneath it.' },
  { handle:'cove-dining-chair', title:'The Cove Dining Chair', price:680, room:'dining', material:'Textured bouclé', dimensions:'24″ W × 23″ D × 30″ H', finishes:[ivory,['Oat bouclé','#aa967b']], description:'A rounded upholstered back wraps into the arms, creating a comfortable seat for coffee, supper or the conversation after.' },
  { handle:'olive-lounge-chair', title:'The Olive Lounge Chair', price:1290, room:'terrace', material:'Teak and outdoor canvas', dimensions:'34″ W × 36″ D × 29″ H', finishes:[['Natural teak','#a48158'],['Weathered teak','#887e6e']], description:'A deep-set outdoor chair with a solid teak frame and loose, inviting cushions. Made for long afternoons and the last light of the day.' },
];

export const stories = [
  { id:'the-light-we-live-in', title:'The light we live in', category:'Architecture', image:'journal-light', subtitle:'An afternoon inside MAISON 08.', copy:['As the sun moves across the house, the same materials take on very different characters. Travertine grows warmer, the curved back of a sofa comes into focus, and the walnut table reflects the last light from the terrace.','The glazing follows the olive trees along the edge of the site. Inside, low furniture keeps those views open and lets daylight reach the centre of the house.'] },
  { id:'the-art-of-gathering', title:'The art of gathering', category:'At Home', image:'dining', subtitle:'Around the Arc Dining Table.', copy:['The dining room sits between the kitchen and the terrace, with enough space to pull up another chair. The table’s oval edge keeps sightlines open for a smaller group, too.','A lowered pendant pools light at the centre of the table. Walnut, paper and linen are allowed to show their grain and texture in the softer light.'] },
];
